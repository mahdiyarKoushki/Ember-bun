import { LandingState, Rect } from '../utils/scrollStoryMath';
import { FramePair } from './filmDecoder';

const STAGE_BG = '#110E09';

function drawImageWithTopStretch(
  ctx: CanvasRenderingContext2D,
  img: ImageBitmap | HTMLImageElement,
  rect: Rect,
  alpha: number
): void {
  const sw = 'naturalWidth' in img ? img.naturalWidth : img.width;
  const sh = 'naturalHeight' in img ? img.naturalHeight : img.height;
  if (!sw || !sh) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);

  // Stretch top 2/900 of source height upward to y = 0 so bottle and pour stream exit the page top seamlessly
  if (rect.y > 0) {
    const srcStripH = Math.max(1, (sh * 2) / 900);
    ctx.drawImage(img, 0, 0, sw, srcStripH, rect.x, 0, rect.w, rect.y + 1);
  }
  ctx.restore();
}

function drawEdgeFeathers(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  rect: Rect
): void {
  const feather = Math.max(40, rect.w * 0.04);
  const rightEdge = rect.x + rect.w;
  const bottomEdge = rect.y + rect.h;

  ctx.fillStyle = STAGE_BG;
  if (rect.x > 0) {
    ctx.fillRect(0, 0, Math.ceil(rect.x) + 1, H);
  }
  if (rightEdge < W) {
    ctx.fillRect(Math.floor(rightEdge) - 1, 0, W - Math.floor(rightEdge) + 2, H);
  }
  if (bottomEdge < H) {
    ctx.fillRect(0, Math.floor(bottomEdge) - 1, W, H - Math.floor(bottomEdge) + 2);
  }

  // Left edge feather
  const leftGrad = ctx.createLinearGradient(rect.x, 0, rect.x + feather, 0);
  leftGrad.addColorStop(0, STAGE_BG);
  leftGrad.addColorStop(1, 'rgba(17, 14, 9, 0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(rect.x - 1, 0, feather + 2, H);

  // Right edge feather
  const rightGrad = ctx.createLinearGradient(rightEdge, 0, rightEdge - feather, 0);
  rightGrad.addColorStop(0, STAGE_BG);
  rightGrad.addColorStop(1, 'rgba(17, 14, 9, 0)');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(rightEdge - feather - 1, 0, feather + 2, H);

  // Bottom edge feather
  const bottomGrad = ctx.createLinearGradient(0, bottomEdge, 0, bottomEdge - feather);
  bottomGrad.addColorStop(0, STAGE_BG);
  bottomGrad.addColorStop(1, 'rgba(17, 14, 9, 0)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, bottomEdge - feather - 1, W, feather + 2);
}

export interface RenderFrameParams {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  filmRect: Rect;
  landing: LandingState;
  framePair: FramePair;
  seamFrame: ImageBitmap | HTMLImageElement | null;
  seamAlpha: number;
}

export function renderStoryFrame({
  ctx,
  W,
  H,
  filmRect,
  landing,
  framePair,
  seamFrame,
  seamAlpha,
}: RenderFrameParams): void {
  if (landing.isLanding) {
    // Transparent canvas so the line-up plate behind the canvas is visible around the masked burger
    ctx.clearRect(0, 0, W, H);

    if (framePair.primary) {
      ctx.save();
      ctx.drawImage(
        framePair.primary,
        landing.drawRect.x,
        landing.drawRect.y,
        landing.drawRect.w,
        landing.drawRect.h
      );
      if (framePair.secondary && framePair.secondaryAlpha > 0.005) {
        ctx.globalAlpha = framePair.secondaryAlpha;
        ctx.drawImage(
          framePair.secondary,
          landing.drawRect.x,
          landing.drawRect.y,
          landing.drawRect.w,
          landing.drawRect.h
        );
      }
      ctx.restore();

      // Cut out burger with elliptical destination-in mask shrinking 3x -> 1x
      const rx = Math.max(1, 0.2 * landing.drawRect.w * landing.maskRadiusMult);
      const ry = Math.max(1, 0.36 * landing.drawRect.h * landing.maskRadiusMult);

      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.translate(landing.cx, landing.cy);
      ctx.scale(1, ry / rx);
      const maskGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      maskGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      maskGrad.addColorStop(0.8, 'rgba(0, 0, 0, 1)');
      maskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = maskGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  ctx.fillStyle = STAGE_BG;
  ctx.fillRect(0, 0, W, H);

  if (framePair.primary) {
    drawImageWithTopStretch(ctx, framePair.primary, filmRect, 1);
  }
  if (framePair.secondary && framePair.secondaryAlpha > 0.005) {
    drawImageWithTopStretch(ctx, framePair.secondary, filmRect, framePair.secondaryAlpha);
  }
  if (seamFrame && seamAlpha > 0.005) {
    drawImageWithTopStretch(ctx, seamFrame, filmRect, seamAlpha);
  }

  drawEdgeFeathers(ctx, W, H, filmRect);
}
