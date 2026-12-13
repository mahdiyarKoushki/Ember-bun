import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLIP_A_DURATION,
  CLIP_B_HOLD_TIME,
  CLIP_C_MAX_TIME,
  computeFilmRect,
  computeLandingState,
  computePlateRect,
  computeScaleUnit,
  computeUiState,
  easeInOutCubic,
  easeOutCubic,
  formatToman,
  getTimelineState,
  isValidIranianMobile,
  smoothstep,
  toPersianDigits,
} from './scrollStoryMath';

test('easing functions hit boundary values accurately', () => {
  assert.equal(smoothstep(0), 0);
  assert.equal(smoothstep(0.5), 0.5);
  assert.equal(smoothstep(1), 1);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
});

test('timeline transitions cleanly across clips A, B, and C without exceeding 3.3s on clip C', () => {
  const introMid = getTimelineState(0, 2.1, false);
  assert.equal(introMid.clip, 'A');
  assert.equal(introMid.time, 2.1);

  const introHeld = getTimelineState(0, 1.0, true);
  assert.equal(introHeld.clip, 'A');
  assert.equal(introHeld.time, CLIP_A_DURATION);

  const bStart = getTimelineState(0.015, 4.24, true);
  assert.equal(bStart.clip, 'B');
  assert.equal(bStart.seamClip, 'A');
  assert.ok(bStart.seamAlpha > 0 && bStart.seamAlpha < 1);

  const bExplode = getTimelineState(0.35, 4.24, true);
  assert.equal(bExplode.clip, 'B');
  assert.ok(bExplode.time > 3.5 && bExplode.time < CLIP_B_HOLD_TIME);

  const bHold = getTimelineState(0.48, 4.24, true);
  assert.equal(bHold.clip, 'B');
  assert.equal(bHold.time, CLIP_B_HOLD_TIME);

  const cStart = getTimelineState(0.56, 4.24, true);
  assert.equal(cStart.clip, 'C');
  assert.equal(cStart.seamClip, 'B');
  assert.ok(cStart.seamAlpha > 0);

  const cEnd = getTimelineState(0.95, 4.24, true);
  assert.equal(cEnd.clip, 'C');
  assert.equal(cEnd.time, CLIP_C_MAX_TIME);
});

test('landing transform maps the burger onto the TRUFFLE plinth at s >= 0.85', () => {
  const { isMobile, u } = computeScaleUnit(1440, 810);
  assert.equal(isMobile, false);
  assert.equal(u, 1);

  const filmRect = computeFilmRect(0.85, 1440, 810, false, 1);
  const plateRect = computePlateRect(1440, 810, false, 1);
  const landed = computeLandingState(0.85, filmRect, plateRect);

  assert.equal(landed.isLanding, true);
  assert.equal(landed.land, 1);
  assert.equal(landed.maskRadiusMult, 1);

  const expectedDstCx = plateRect.x + 0.4155 * plateRect.w;
  assert.ok(Math.abs(landed.cx - expectedDstCx) < 0.001);

  const bottomBunY = landed.drawRect.y + 0.833 * landed.drawRect.h;
  const plinthTopY = plateRect.y + 0.808 * plateRect.h;
  assert.ok(Math.abs(bottomBunY - plinthTopY) < 0.01);
});

test('UI states fade and switch active dash at exact scroll thresholds', () => {
  const atStart = computeUiState(0, 810, 1);
  assert.equal(atStart.s1Opacity, 1);
  assert.equal(atStart.s2TitleOpacity, 0);
  assert.equal(atStart.activeDash, 0);
  assert.equal(atStart.plateOpacity, 0);

  const atHold = computeUiState(0.45, 810, 1);
  assert.equal(atHold.s1Opacity, 0);
  assert.equal(atHold.s2TitleOpacity, 1);
  assert.equal(atHold.activeDash, 1);
  assert.equal(atHold.labels.length, 4);
  for (const label of atHold.labels) {
    assert.equal(label.opacity, 1);
    assert.equal(label.lineScale, 1);
  }

  const atEnd = computeUiState(0.95, 810, 1);
  assert.equal(atEnd.plateOpacity, 1);
  assert.equal(atEnd.s3Opacity, 1);
  assert.equal(atEnd.dashesOpacity, 0);
  for (const tag of atEnd.tags) {
    assert.equal(tag.opacity, 1);
  }
});

test('Persian digit, Toman currency formatting, and Iranian mobile validation work correctly', () => {
  assert.equal(toPersianDigits(12345), '۱۲۳۴۵');
  assert.equal(formatToman(465000), '۴۶۵٬۰۰۰ تومان');
  assert.equal(isValidIranianMobile('09123456789'), true);
  assert.equal(isValidIranianMobile('۰۹۱۲-۳۴۵-۶۷۸۹'), true);
  assert.equal(isValidIranianMobile('12345'), false);
});
