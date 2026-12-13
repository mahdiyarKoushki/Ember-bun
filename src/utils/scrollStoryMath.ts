export type ClipKey = 'A' | 'B' | 'C';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TimelineState {
  clip: ClipKey;
  time: number;
  seamClip: ClipKey | null;
  seamTime: number;
  seamAlpha: number;
}

export interface LandingState {
  land: number;
  isLanding: boolean;
  scale: number;
  cx: number;
  cy: number;
  drawRect: Rect;
  maskProgress: number;
  maskRadiusMult: number;
}

export interface LabelUiState {
  opacity: number;
  lineScale: number;
}

export interface TagUiState {
  opacity: number;
  translateY: number;
}

export interface UiState {
  s1Opacity: number;
  s1TranslateY: number;
  s2TitleOpacity: number;
  s2TitleTranslateY: number;
  labels: LabelUiState[];
  arrowsOpacity: number;
  dashesOpacity: number;
  activeDash: 0 | 1;
  plateOpacity: number;
  s3Opacity: number;
  s3TranslateY: number;
  tags: TagUiState[];
}

export const CLIP_FPS = 25;
export const CLIP_A_DURATION = 4.24;
export const CLIP_B_HOLD_TIME = 4.2;
export const CLIP_C_MAX_TIME = 3.3;

export const ASSETS = {
  clipA:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185835_f1253cbc-996a-490c-905d-677c6da14425.mp4',
  clipB:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185836_305ff7ff-0eaa-40a9-8ebd-80013923a8f3.mp4',
  clipC:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185838_789c527a-dfa7-4c0e-b4c7-0dfcd9f9d5cc.mp4',
  startStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_185633_233ef90f-8e7e-4053-b048-5912caa9ab42.png&w=1920&q=85',
  lineupPlate:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_185641_f515eecd-aa12-4321-bd19-745355e006db.png&w=1920&q=85',
  mp4boxUrl: 'https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js',
} as const;

export interface LayerLabelSpec {
  id: string;
  labelFa: string;
  /** Desktop RTL line start X in 1440x810 design space (burger left edge) */
  designLineStartX: number;
  /** Desktop RTL center Y in 1440x810 design space */
  designY: number;
  /** Mobile RTL normalized frame anchor point (mirrored from original LTR spec) */
  mobileFrameX: number;
  mobileFrameY: number;
}

export const LAYER_LABELS: LayerLabelSpec[] = [
  {
    id: 'brioche',
    labelFa: 'نان بریوش',
    designLineStartX: 566,
    designY: 239,
    mobileFrameX: 0.388,
    mobileFrameY: 0.232,
  },
  {
    id: 'sauce',
    labelFa: 'سس مخصوص',
    designLineStartX: 574,
    designY: 335,
    mobileFrameX: 0.405,
    mobileFrameY: 0.357,
  },
  {
    id: 'smash',
    labelFa: 'دابل اسمش',
    designLineStartX: 542,
    designY: 531,
    mobileFrameX: 0.383,
    mobileFrameY: 0.598,
  },
  {
    id: 'pickles',
    labelFa: 'خیارشور خانگی',
    designLineStartX: 574,
    designY: 623,
    mobileFrameX: 0.402,
    mobileFrameY: 0.71,
  },
];

export const DESKTOP_LABEL_LINE_END_X = 480;
export const DESKTOP_LABEL_TEXT_RIGHT_X = 468;

export interface PlateTagSpec {
  id: string;
  labelFa: string;
  xFrac: number;
  yFrac: number;
}

export const PLATE_TAGS: PlateTagSpec[] = [
  { id: 'classic', labelFa: 'کلاسیک', xFrac: 0.0993, yFrac: 0.479 },
  { id: 'bacon', labelFa: 'بیکن', xFrac: 0.268, yFrac: 0.421 },
  { id: 'truffle', labelFa: 'ترافل', xFrac: 0.4174, yFrac: 0.495 },
  { id: 'chicken', labelFa: 'چیکن', xFrac: 0.568, yFrac: 0.321 },
  { id: 'fire', labelFa: 'آتشین', xFrac: 0.72, yFrac: 0.509 },
  { id: 'garden', labelFa: 'گاردن', xFrac: 0.8917, yFrac: 0.396 },
];

export function clamp(v: number, lo = 0, hi = 1): number {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(v: number, a: number, b: number): number {
  if (b === a) return v >= b ? 1 : 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function computeScaleUnit(W: number, H: number): { isMobile: boolean; u: number } {
  const isMobile = W <= 820;
  const u = isMobile ? 1 : Math.min(W / 1440, H / 810);
  return { isMobile, u };
}

export function getScrollMultiplier(isMobile: boolean): number {
  return isMobile ? 5.2 : 6.0;
}

export function getTimelineState(
  rawS: number,
  introTime: number,
  introDone: boolean
): TimelineState {
  const s = clamp(rawS, 0, 1);

  if (s <= 0) {
    return {
      clip: 'A',
      time: introDone ? CLIP_A_DURATION : clamp(introTime, 0, CLIP_A_DURATION),
      seamClip: null,
      seamTime: 0,
      seamAlpha: 0,
    };
  }

  if (s <= 0.3) {
    const t = (s / 0.3) * 2.0;
    const seamAlpha = t < 0.5 ? 1 - smoothstep(t / 0.5) : 0;
    return {
      clip: 'B',
      time: t,
      seamClip: seamAlpha > 0.001 ? 'A' : null,
      seamTime: CLIP_A_DURATION,
      seamAlpha,
    };
  }

  if (s <= 0.4) {
    const u = (s - 0.3) / 0.1;
    const t = 2.0 + easeOutCubic(u) * (CLIP_B_HOLD_TIME - 2.0);
    return {
      clip: 'B',
      time: t,
      seamClip: null,
      seamTime: 0,
      seamAlpha: 0,
    };
  }

  if (s <= 0.55) {
    return {
      clip: 'B',
      time: CLIP_B_HOLD_TIME,
      seamClip: null,
      seamTime: 0,
      seamAlpha: 0,
    };
  }

  if (s <= 0.75) {
    const t = ((s - 0.55) / 0.2) * CLIP_C_MAX_TIME;
    const seamAlpha = t < 0.5 ? 1 - smoothstep(t / 0.5) : 0;
    return {
      clip: 'C',
      time: Math.min(t, CLIP_C_MAX_TIME),
      seamClip: seamAlpha > 0.001 ? 'B' : null,
      seamTime: CLIP_B_HOLD_TIME,
      seamAlpha,
    };
  }

  return {
    clip: 'C',
    time: CLIP_C_MAX_TIME,
    seamClip: null,
    seamTime: 0,
    seamAlpha: 0,
  };
}

export function computeFilmRect(
  s: number,
  W: number,
  H: number,
  isMobile: boolean,
  u: number
): Rect {
  const k2 = easeInOutCubic(seg(s, 0.02, 0.14));

  if (!isMobile) {
    const fw = lerp(1394, 1477, k2) * u;
    const fh = (fw * 9) / 16;
    const y = H / 2 + lerp(-431, -374, k2) * u;
    // RTL mirrored horizontal shift so section 2 burger shifts +16u right, leaving room on left for RTL labels
    const x = W / 2 + lerp(-4, 16, k2) * u - lerp(0.492, 0.48, k2) * fw;
    return { x, y, w: fw, h: fh };
  }

  const fw = 2.2 * W;
  const fh = (fw * 9) / 16;
  const cx = lerp(0.5 * W, 0.615 * W, k2);
  const cy = lerp(0.5 * H, 0.53 * H, k2);
  return {
    x: cx - 0.485 * fw,
    y: cy - 0.5 * fh,
    w: fw,
    h: fh,
  };
}

export function computePlateRect(
  W: number,
  H: number,
  isMobile: boolean,
  u: number,
  mobileCopyBottom = 260
): Rect {
  if (!isMobile) {
    const pw = 1440 * u;
    const ph = 810 * u;
    return {
      x: (W - pw) / 2,
      y: H / 2 - 405 * u,
      w: pw,
      h: ph,
    };
  }

  const pw = 1.04 * W;
  const ph = (pw * 9) / 16;
  const spaceTop = mobileCopyBottom + 24;
  const spaceBottom = H - 70;
  const py = spaceTop + Math.max(0, (spaceBottom - spaceTop - ph) / 2);
  return {
    x: (W - pw) / 2,
    y: py,
    w: pw,
    h: ph,
  };
}

export function computeLandingState(s: number, filmRect: Rect, plateRect: Rect): LandingState {
  const land = easeInOutCubic(seg(s, 0.75, 0.85));
  const srcCx = filmRect.x + 0.493 * filmRect.w;
  const srcCy = filmRect.y + 0.53 * filmRect.h;

  const k = (0.151 * plateRect.w) / (0.346 * filmRect.w);
  const dstCx = plateRect.x + 0.4155 * plateRect.w;
  const dstCy = plateRect.y + 0.808 * plateRect.h - (0.833 - 0.53) * filmRect.h * k;

  const scale = lerp(1, k, land);
  const cx = lerp(srcCx, dstCx, land);
  const cy = lerp(srcCy, dstCy, land);

  const drawW = filmRect.w * scale;
  const drawH = filmRect.h * scale;
  const drawX = cx - 0.493 * drawW;
  const drawY = cy - 0.53 * drawH;

  const maskProgress = clamp(land * 3, 0, 1);
  const maskRadiusMult = lerp(3, 1, maskProgress);

  return {
    land,
    isLanding: land > 0.0005,
    scale,
    cx,
    cy,
    drawRect: { x: drawX, y: drawY, w: drawW, h: drawH },
    maskProgress,
    maskRadiusMult,
  };
}

export function computeUiState(rawS: number, H: number, u: number): UiState {
  const s = clamp(rawS, 0, 1);

  const s1Opacity = 1 - smoothstep(seg(s, 0.02, 0.085));
  const s1TranslateY = -seg(s, 0, 0.1) * 60 * u;

  const s2InOp = smoothstep(seg(s, 0.06, 0.12));
  const s2InY = (1 - easeOutCubic(seg(s, 0.06, 0.13))) * 26 * u;
  const s2OutOp = 1 - smoothstep(seg(s, 0.6, 0.72));
  const s2OutY = -easeInOutCubic(seg(s, 0.6, 0.72)) * 0.28 * H;

  const labelOutOp = 1 - smoothstep(seg(s, 0.555, 0.585));
  const labels: LabelUiState[] = LAYER_LABELS.map((_, i) => {
    const t = seg(s, 0.36 + 0.012 * i, 0.4 + 0.012 * i);
    return {
      opacity: smoothstep(t) * labelOutOp,
      lineScale: lerp(0.2, 1, easeOutCubic(t)),
    };
  });

  const arrowsOpacity =
    smoothstep(seg(s, 0.1, 0.14)) * (1 - smoothstep(seg(s, 0.58, 0.66)));

  const activeDash: 0 | 1 = s < 0.08 ? 0 : 1;
  const dashesOpacity = 1 - smoothstep(seg(s, 0.68, 0.76));

  const plateOpacity = smoothstep(seg(s, 0.765, 0.845));

  const s3T = seg(s, 0.8, 0.88);
  const s3Opacity = smoothstep(s3T);
  const s3TranslateY = (1 - easeOutCubic(s3T)) * 30 * u;

  const tags: TagUiState[] = PLATE_TAGS.map((_, i) => {
    const t = seg(s, 0.83 + 0.01 * i, 0.89 + 0.01 * i);
    return {
      opacity: smoothstep(t),
      translateY: (1 - easeOutCubic(t)) * 10,
    };
  });

  return {
    s1Opacity,
    s1TranslateY,
    s2TitleOpacity: s2InOp * s2OutOp,
    s2TitleTranslateY: s2InY + s2OutY,
    labels,
    arrowsOpacity,
    dashesOpacity,
    activeDash,
    plateOpacity,
    s3Opacity,
    s3TranslateY,
    tags,
  };
}

export function toPersianDigits(value: string | number): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

export function formatToman(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return `${toPersianDigits(formatted)} تومان`;
}

export function isValidIranianMobile(input: string): boolean {
  const normalized = input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[\s-]/g, '');
  return /^09\d{9}$/.test(normalized);
}
