import { ASSETS, CLIP_FPS, ClipKey } from '../utils/scrollStoryMath';

export interface FramePair {
  primary: ImageBitmap | HTMLImageElement | null;
  secondary: ImageBitmap | HTMLImageElement | null;
  secondaryAlpha: number;
}

const MAX_LRU_ENTRIES = 60;
const PREFETCH_BEHIND = 3;
const PREFETCH_AHEAD = 8;

const WORKER_SOURCE = `
self.onmessage = async (event) => {
  const { key, url, mp4boxUrl } = event.data;
  try {
    if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
      self.postMessage({ key, type: 'error', message: 'WebCodecs unavailable' });
      return;
    }

    if (!self.MP4Box) {
      importScripts(mp4boxUrl);
    }

    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    const buffer = await response.arrayBuffer();
    buffer.fileStart = 0;

    const mp4boxfile = self.MP4Box.createFile();
    let videoTrack = null;
    const allSamples = [];

    const readyPromise = new Promise((resolve, reject) => {
      mp4boxfile.onError = (err) => reject(new Error(String(err)));
      mp4boxfile.onReady = (info) => {
        videoTrack = info.videoTracks && info.videoTracks[0];
        if (!videoTrack) {
          reject(new Error('No video track found'));
          return;
        }
        mp4boxfile.setExtractionOptions(videoTrack.id, null, {
          nbSamples: Math.max(videoTrack.nb_samples || 200, 200),
        });
        mp4boxfile.start();
        resolve(videoTrack);
      };
      mp4boxfile.onSamples = (_id, _user, samples) => {
        for (let i = 0; i < samples.length; i++) {
          allSamples.push(samples[i]);
        }
      };
    });

    mp4boxfile.appendBuffer(buffer);
    mp4boxfile.flush();
    await readyPromise;

    let description;
    const trak = mp4boxfile.getTrackById(videoTrack.id);
    const entries = trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd && trak.mdia.minf.stbl.stsd.entries;
    const entry = entries && entries[0];
    const box = entry && (entry.avcC || entry.hvcC || entry.vpcC || entry.av1C);
    if (box) {
      const stream = new self.DataStream(undefined, 0, self.DataStream.BIG_ENDIAN);
      box.write(stream);
      description = new Uint8Array(stream.buffer, 8);
    }

    const config = {
      codec: videoTrack.codec,
      codedWidth: videoTrack.video.width,
      codedHeight: videoTrack.video.height,
      description,
    };

    const support = await VideoDecoder.isConfigSupported(config);
    if (!support || !support.supported) {
      self.postMessage({ key, type: 'error', message: 'Codec unsupported: ' + videoTrack.codec });
      return;
    }

    let pendingTasks = [];
    let decoderError = null;
    const canvasPool = [
      new OffscreenCanvas(1600, 900),
      new OffscreenCanvas(1600, 900),
      new OffscreenCanvas(1600, 900),
      new OffscreenCanvas(1600, 900),
    ];
    let poolIndex = 0;

    const decoder = new VideoDecoder({
      output: (frame) => {
        const index = Math.max(0, Math.round((frame.timestamp / 1e6) * 25));
        const c = canvasPool[poolIndex % canvasPool.length];
        poolIndex += 1;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(frame, 0, 0, 1600, 900);
        }
        frame.close();
        const task = c
          .convertToBlob({ type: 'image/jpeg', quality: 0.9 })
          .then((blob) => {
            self.postMessage({ key, type: 'frame', i: index, blob });
          })
          .catch(() => {});
        pendingTasks.push(task);
      },
      error: (err) => {
        decoderError = err;
      },
    });

    decoder.configure(config);

    for (let i = 0; i < allSamples.length; i++) {
      if (decoderError) throw decoderError;
      const sample = allSamples[i];
      const chunk = new EncodedVideoChunk({
        type: sample.is_sync ? 'key' : 'delta',
        timestamp: Math.round((sample.cts * 1e6) / sample.timescale),
        duration: Math.round((sample.duration * 1e6) / sample.timescale),
        data: sample.data,
      });
      decoder.decode(chunk);
      if (pendingTasks.length >= 4) {
        await Promise.all(pendingTasks);
        pendingTasks = [];
      }
    }

    await decoder.flush();
    decoder.close();
    if (pendingTasks.length > 0) {
      await Promise.all(pendingTasks);
    }

    self.postMessage({ key, type: 'done', total: allSamples.length });
  } catch (err) {
    self.postMessage({
      key,
      type: 'error',
      message: err && err.message ? err.message : String(err),
    });
  }
};
`;

interface ClipStore {
  blobs: Map<number, Blob>;
  maxIndex: number;
  done: boolean;
  failed: boolean;
}

export class FilmDecoder {
  private stores: Record<ClipKey, ClipStore> = {
    A: { blobs: new Map(), maxIndex: -1, done: false, failed: false },
    B: { blobs: new Map(), maxIndex: -1, done: false, failed: false },
    C: { blobs: new Map(), maxIndex: -1, done: false, failed: false },
  };

  private bitmapCache = new Map<string, ImageBitmap>();
  private inFlight = new Set<string>();
  private startStill: HTMLImageElement | null = null;
  private workers: Worker[] = [];
  private workerUrl: string | null = null;
  private destroyed = false;
  private onFrameDecoded?: () => void;

  constructor(onFrameDecoded?: () => void) {
    this.onFrameDecoded = onFrameDecoded;
  }

  public loadStartStill(): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (!this.destroyed) {
          this.startStill = img;
          this.onFrameDecoded?.();
        }
        resolve(img);
      };
      img.onerror = () => {
        resolve(null);
      };
      img.src = ASSETS.startStill;
    });
  }

  public getStartStill(): HTMLImageElement | null {
    return this.startStill;
  }

  public hasFrames(clip: ClipKey): boolean {
    return this.stores[clip].blobs.size > 0;
  }

  public getFrameCount(clip: ClipKey): number {
    return this.stores[clip].blobs.size;
  }

  public async startDecodingSequence(onClipAReady: () => void): Promise<void> {
    if (this.destroyed) return;
    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    this.workerUrl = URL.createObjectURL(blob);

    // Decode Clip A first for fast intro start, while starting Clip B & C in parallel workers right after
    const workerA = new Worker(this.workerUrl);
    this.workers.push(workerA);

    try {
      await this.decodeClipWithTimeout(workerA, 'A', ASSETS.clipA, 15000);
    } catch {
      this.stores.A.failed = true;
    }

    if (!this.destroyed) {
      onClipAReady();
    }

    if (this.destroyed || this.stores.A.failed) {
      return;
    }

    // Decode Clip B and Clip C concurrently in separate workers for rapid scroll readiness
    const workerB = workerA;
    const workerC = new Worker(this.workerUrl);
    this.workers.push(workerC);

    await Promise.all([
      this.decodeClipWithTimeout(workerB, 'B', ASSETS.clipB, 25000).catch(() => {
        this.stores.B.failed = true;
      }),
      this.decodeClipWithTimeout(workerC, 'C', ASSETS.clipC, 25000).catch(() => {
        this.stores.C.failed = true;
      }),
    ]);
  }

  private decodeClipWithTimeout(
    worker: Worker,
    key: ClipKey,
    url: string,
    timeoutMs: number
  ): Promise<void> {
    return new Promise((resolve) => {
      if (this.destroyed) {
        resolve();
        return;
      }

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.removeEventListener('message', handleMessage);
        resolve();
      };

      const timer = setTimeout(() => {
        finish();
      }, timeoutMs);

      const handleMessage = (event: MessageEvent) => {
        const data = event.data;
        if (!data || data.key !== key) return;

        if (data.type === 'frame') {
          const store = this.stores[key];
          store.blobs.set(data.i, data.blob);
          if (data.i > store.maxIndex) {
            store.maxIndex = data.i;
          }
          if (data.i === 0 || (key === 'B' && data.i === 105) || (key === 'C' && data.i === 82)) {
            this.requestBitmap(key, data.i);
          }
          this.onFrameDecoded?.();
        } else if (data.type === 'done') {
          this.stores[key].done = true;
          finish();
        } else if (data.type === 'error') {
          this.stores[key].failed = true;
          finish();
        }
      };

      worker.addEventListener('message', handleMessage);
      worker.postMessage({ key, url, mp4boxUrl: ASSETS.mp4boxUrl });
    });
  }

  private touchLru(cacheKey: string, bitmap: ImageBitmap): void {
    if (this.bitmapCache.has(cacheKey)) {
      this.bitmapCache.delete(cacheKey);
    }
    this.bitmapCache.set(cacheKey, bitmap);
    while (this.bitmapCache.size > MAX_LRU_ENTRIES) {
      const oldestKey = this.bitmapCache.keys().next().value;
      if (oldestKey === undefined) break;
      const evicted = this.bitmapCache.get(oldestKey);
      this.bitmapCache.delete(oldestKey);
      evicted?.close();
    }
  }

  private requestBitmap(clip: ClipKey, index: number): void {
    if (this.destroyed) return;
    const cacheKey = `${clip}:${index}`;
    if (this.bitmapCache.has(cacheKey) || this.inFlight.has(cacheKey)) return;

    const blob = this.stores[clip].blobs.get(index);
    if (!blob) return;

    this.inFlight.add(cacheKey);
    createImageBitmap(blob)
      .then((bitmap) => {
        this.inFlight.delete(cacheKey);
        if (this.destroyed) {
          bitmap.close();
          return;
        }
        this.touchLru(cacheKey, bitmap);
        this.onFrameDecoded?.();
      })
      .catch(() => {
        this.inFlight.delete(cacheKey);
      });
  }

  private getNearestCachedBitmap(clip: ClipKey, targetIndex: number): ImageBitmap | null {
    const exactKey = `${clip}:${targetIndex}`;
    const exact = this.bitmapCache.get(exactKey);
    if (exact) {
      this.touchLru(exactKey, exact);
      return exact;
    }

    this.requestBitmap(clip, targetIndex);

    // Search backwards first so we show the last decoded frame before targetIndex
    for (let i = targetIndex - 1; i >= 0; i--) {
      const k = `${clip}:${i}`;
      const bm = this.bitmapCache.get(k);
      if (bm) return bm;
    }

    // Then search forward slightly if needed
    const maxI = this.stores[clip].maxIndex;
    for (let i = targetIndex + 1; i <= maxI; i++) {
      const k = `${clip}:${i}`;
      const bm = this.bitmapCache.get(k);
      if (bm) return bm;
    }

    return null;
  }

  public prefetchAround(clip: ClipKey, centerIndex: number, direction: number): void {
    const store = this.stores[clip];
    if (store.maxIndex < 0) return;

    const dir = direction < 0 ? -1 : 1;
    const startOffset = dir > 0 ? -PREFETCH_BEHIND : -PREFETCH_AHEAD;
    const endOffset = dir > 0 ? PREFETCH_AHEAD : PREFETCH_BEHIND;

    for (let offset = startOffset; offset <= endOffset; offset++) {
      const idx = centerIndex + offset;
      if (idx >= 0 && idx <= store.maxIndex) {
        this.requestBitmap(clip, idx);
      }
    }
  }

  public getFramePair(clip: ClipKey, timeSeconds: number, scrollDir: number): FramePair {
    const store = this.stores[clip];
    if (store.blobs.size === 0) {
      // Fallback to clip A's last frame or start still so the canvas is never blank
      if (clip !== 'A' && this.stores.A.maxIndex >= 0) {
        const lastA = this.getNearestCachedBitmap('A', this.stores.A.maxIndex);
        if (lastA) {
          return { primary: lastA, secondary: null, secondaryAlpha: 0 };
        }
      }
      return { primary: this.startStill, secondary: null, secondaryAlpha: 0 };
    }

    const f = Math.max(0, timeSeconds * CLIP_FPS);
    const i0 = Math.min(store.maxIndex, Math.floor(f));
    const i1 = Math.min(store.maxIndex, i0 + 1);
    const frac = i1 > i0 ? f - i0 : 0;

    this.prefetchAround(clip, i0, scrollDir);

    const primary = this.getNearestCachedBitmap(clip, i0) ?? this.startStill;
    const secondary =
      frac > 0.005 ? this.bitmapCache.get(`${clip}:${i1}`) ?? null : null;

    if (frac > 0.005 && !secondary) {
      this.requestBitmap(clip, i1);
    }

    return {
      primary,
      secondary,
      secondaryAlpha: secondary ? frac : 0,
    };
  }

  public getSingleFrame(clip: ClipKey, timeSeconds: number): ImageBitmap | HTMLImageElement | null {
    const store = this.stores[clip];
    if (store.blobs.size === 0) return null;
    const idx = Math.min(store.maxIndex, Math.max(0, Math.round(timeSeconds * CLIP_FPS)));
    return this.getNearestCachedBitmap(clip, idx);
  }

  public destroy(): void {
    this.destroyed = true;
    for (const w of this.workers) {
      w.terminate();
    }
    this.workers = [];
    if (this.workerUrl) {
      URL.revokeObjectURL(this.workerUrl);
      this.workerUrl = null;
    }
    for (const bm of this.bitmapCache.values()) {
      bm.close();
    }
    this.bitmapCache.clear();
    this.inFlight.clear();
  }
}
