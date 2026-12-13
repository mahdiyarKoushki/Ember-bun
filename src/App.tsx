import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { MenuCategory } from './data/menuData';
import {
  ASSETS,
  CLIP_A_DURATION,
  DESKTOP_LABEL_LINE_END_X,
  DESKTOP_LABEL_TEXT_RIGHT_X,
  LAYER_LABELS,
  PLATE_TAGS,
  clamp,
  computeFilmRect,
  computeLandingState,
  computePlateRect,
  computeScaleUnit,
  computeUiState,
  getScrollMultiplier,
  getTimelineState,
} from './utils/scrollStoryMath';
import { FilmDecoder } from './engine/filmDecoder';
import { renderStoryFrame } from './engine/canvasRenderer';
import { Navbar } from './components/Navbar';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  RtlArrowIcon,
} from './components/Icons';
import { CartMap, InteractiveOverlays } from './components/InteractiveOverlays';

export default function App() {
  const storyRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const plateRef = useRef<HTMLImageElement | null>(null);

  const s1aRef = useRef<HTMLDivElement | null>(null);
  const s1bRef = useRef<HTMLDivElement | null>(null);
  const s2tRef = useRef<HTMLDivElement | null>(null);
  const s3tRef = useRef<HTMLDivElement | null>(null);
  const arrowPrevRef = useRef<HTMLButtonElement | null>(null);
  const arrowNextRef = useRef<HTMLButtonElement | null>(null);
  const dashRowRef = useRef<HTMLDivElement | null>(null);
  const dash0Ref = useRef<HTMLSpanElement | null>(null);
  const dash1Ref = useRef<HTMLSpanElement | null>(null);

  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);

  const lenisRef = useRef<Lenis | null>(null);
  const scrollMaxRef = useRef<number>(1);
  const scrollTargetRef = useRef<number>(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuCategory, setMenuCategory] = useState<MenuCategory>('burgers');
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [cart, setCart] = useState<CartMap>({});

  const anyModalOpen = menuOpen || navOpen || searchOpen;

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, q) => sum + q, 0),
    [cart]
  );

  const handleUpdateCart = useCallback((itemId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[itemId] ?? 0) + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
  }, []);

  const handleClearCart = useCallback(() => {
    setCart({});
  }, []);

  const scrollToProgress = useCallback((targetS: number, duration = 1.2) => {
    const maxScroll = scrollMaxRef.current;
    const targetY = clamp(targetS, 0, 1) * maxScroll;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  // Pause Lenis scrolling while a full-height overlay drawer/modal is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (anyModalOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [anyModalOpen]);

  // Close overlays with Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setNavOpen(false);
        setSearchOpen(false);
        setChatOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Main scroll-story loop, Lenis smooth scroll, reveal choreography, and film decoding
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = window.innerWidth;
    let H = stageRef.current?.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let { isMobile, u } = computeScaleUnit(W, H);

    let introStartedAt: number | null = null;
    let introDone = reducedMotion;
    let prevScrollY = window.scrollY;
    let scrollDir = 1;
    let needsRedraw = true;

    const decoder = new FilmDecoder(() => {
      needsRedraw = true;
    });

    const syncDimensions = () => {
      W = window.innerWidth;
      H = stageRef.current?.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = computeScaleUnit(W, H);
      isMobile = scale.isMobile;
      u = scale.u;

      document.documentElement.style.setProperty('--u', `${u}px`);

      const mult = getScrollMultiplier(isMobile);
      const scrollSpan = mult * H;
      scrollMaxRef.current = Math.max(1, scrollSpan);
      if (storyRef.current) {
        storyRef.current.style.height = `${H + scrollSpan}px`;
      }

      const cv = canvasRef.current;
      if (cv) {
        cv.width = Math.max(1, Math.round(W * dpr));
        cv.height = Math.max(1, Math.round(H * dpr));
      }

      needsRedraw = true;
    };

    syncDimensions();
    window.addEventListener('resize', syncDimensions);

    // Initialize Lenis smooth scroll driven from our own RAF
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    // Section 1 reveal animation after fonts ready + 2.6s failsafe
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    let revealed = false;
    const forceReveal = () => {
      if (revealed) return;
      revealed = true;
      for (const el of revealEls) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      }
    };

    if (reducedMotion) {
      forceReveal();
    } else {
      const failsafeTimer = window.setTimeout(forceReveal, 2600);
      document.fonts.ready.then(() => {
        if (revealed) return;
        revealed = true;
        window.clearTimeout(failsafeTimer);
        revealEls.forEach((el, i) => {
          if (typeof el.animate === 'function') {
            el.animate(
              [
                { opacity: 0, transform: 'translateY(16px)' },
                { opacity: 1, transform: 'none' },
              ],
              {
                duration: 1000,
                delay: 150 + 80 * i,
                easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
                fill: 'forwards',
              }
            );
          } else {
            el.style.opacity = '1';
          }
        });
      });
    }

    // Load start still immediately, then decode clip A -> B -> C in worker
    decoder.loadStartStill().then(() => {
      needsRedraw = true;
    });

    decoder.startDecodingSequence(() => {
      if (!reducedMotion && introStartedAt === null) {
        introStartedAt = performance.now();
      }
      needsRedraw = true;
    });

    // Render loop
    let rafId = 0;
    let lastDrawnKey = '';

    const tick = (now: number) => {
      lenis.raf(now);

      const scrollY = window.scrollY;
      if (scrollY !== prevScrollY) {
        scrollDir = scrollY > prevScrollY ? 1 : -1;
        prevScrollY = scrollY;
        needsRedraw = true;
      }

      const s = clamp(scrollY / scrollMaxRef.current, 0, 1);
      scrollTargetRef.current = s;
      if (s > 0.0005 && !introDone) {
        introDone = true;
      }

      let introTime = 0;
      if (introDone) {
        introTime = CLIP_A_DURATION;
      } else if (introStartedAt !== null) {
        introTime = (now - introStartedAt) / 1000;
        if (introTime >= 4.2) {
          introTime = CLIP_A_DURATION;
          introDone = true;
        }
        needsRedraw = true;
      }

      const timeline = getTimelineState(s, introTime, introDone);
      const filmRect = computeFilmRect(s, W, H, isMobile, u);

      const mobileCopyBottom =
        isMobile && s3tRef.current
          ? s3tRef.current.getBoundingClientRect().bottom || 240
          : 240;
      const plateRect = computePlateRect(W, H, isMobile, u, mobileCopyBottom);
      const landing = computeLandingState(s, filmRect, plateRect);
      const ui = computeUiState(s, H, u);

      // Update dataset attributes for testability (zero React re-renders)
      if (storyRef.current) {
        storyRef.current.dataset.scrollProgress = s.toFixed(3);
        storyRef.current.dataset.clip = timeline.clip;
        storyRef.current.dataset.section = s < 0.08 ? '1' : s < 0.75 ? '2' : '3';
        storyRef.current.dataset.introDone = introDone ? 'true' : 'false';
        storyRef.current.dataset.frames = `${decoder.getFrameCount('A')}/${decoder.getFrameCount(
          'B'
        )}/${decoder.getFrameCount('C')}`;
      }

      // Position & fade line-up plate
      const plateEl = plateRef.current;
      if (plateEl) {
        plateEl.style.left = `${plateRect.x}px`;
        plateEl.style.top = `${plateRect.y}px`;
        plateEl.style.width = `${plateRect.w}px`;
        plateEl.style.height = `${plateRect.h}px`;
        plateEl.style.opacity = `${ui.plateOpacity}`;
        plateEl.style.visibility = ui.plateOpacity > 0.002 ? 'visible' : 'hidden';
      }

      // Section 1 copy blocks
      const applyVis = (el: HTMLElement | null, op: number, transform?: string) => {
        if (!el) return;
        el.style.opacity = `${op}`;
        el.style.visibility = op > 0.002 ? 'visible' : 'hidden';
        if (transform !== undefined) {
          el.style.transform = transform;
        }
      };

      applyVis(s1aRef.current, ui.s1Opacity, `translate3d(0, ${ui.s1TranslateY}px, 0)`);
      applyVis(s1bRef.current, ui.s1Opacity, `translate3d(0, ${ui.s1TranslateY}px, 0)`);

      // Section 2 title
      applyVis(
        s2tRef.current,
        ui.s2TitleOpacity,
        `translate3d(-50%, ${ui.s2TitleTranslateY}px, 0)`
      );

      // Section 2 RTL layer labels
      for (let i = 0; i < LAYER_LABELS.length; i++) {
        const spec = LAYER_LABELS[i];
        const labelEl = labelRefs.current[i];
        const lineEl = labelLineRefs.current[i];
        const st = ui.labels[i];
        if (!labelEl || !lineEl) continue;

        if (!isMobile) {
          const startX = W / 2 + (spec.designLineStartX - 720) * u;
          const endX = W / 2 + (DESKTOP_LABEL_LINE_END_X - 720) * u;
          const cy = H / 2 + (spec.designY - 405) * u;
          const lineLen = Math.max(24, startX - endX);
          const textRightX = W / 2 + (DESKTOP_LABEL_TEXT_RIGHT_X - 720) * u;

          // Position row so the leader line ends at startX (burger left edge)
          labelEl.style.right = `${W - startX}px`;
          labelEl.style.top = `${cy}px`;
          labelEl.style.transform = 'translateY(-50%)';
          lineEl.style.width = `${lineLen}px`;
          lineEl.style.transform = `scaleX(${st.lineScale})`;
          labelEl.dataset.textAnchor = `${Math.round(textRightX)}`;
        } else {
          const anchorX = filmRect.x + spec.mobileFrameX * filmRect.w - 7;
          const anchorY = filmRect.y + spec.mobileFrameY * filmRect.h;
          const lineEndX = 0.345 * W;
          const lineLen = Math.max(18, anchorX - lineEndX);

          labelEl.style.right = `${Math.max(8, W - anchorX)}px`;
          labelEl.style.top = `${anchorY}px`;
          labelEl.style.transform = 'translateY(-50%)';
          lineEl.style.width = `${lineLen}px`;
          lineEl.style.transform = `scaleX(${st.lineScale})`;
        }

        labelEl.style.opacity = `${st.opacity}`;
        labelEl.style.visibility = st.opacity > 0.002 ? 'visible' : 'hidden';
      }

      // Section 2 arrows
      applyVis(arrowPrevRef.current, ui.arrowsOpacity);
      applyVis(arrowNextRef.current, ui.arrowsOpacity);

      // Slider dashes
      applyVis(dashRowRef.current, ui.dashesOpacity);
      if (dash0Ref.current && dash1Ref.current) {
        dash0Ref.current.classList.toggle('is-active', ui.activeDash === 0);
        dash1Ref.current.classList.toggle('is-active', ui.activeDash === 1);
      }

      // Section 3 copy
      applyVis(s3tRef.current, ui.s3Opacity, `translate3d(0, ${ui.s3TranslateY}px, 0)`);

      // Section 3 tags positioned over plate fractions
      for (let i = 0; i < PLATE_TAGS.length; i++) {
        const tag = PLATE_TAGS[i];
        const el = tagRefs.current[i];
        const st = ui.tags[i];
        if (!el) continue;

        const tx = plateRect.x + tag.xFrac * plateRect.w;
        const ty = plateRect.y + tag.yFrac * plateRect.h;
        el.style.left = `${tx}px`;
        el.style.top = `${ty}px`;
        el.style.opacity = `${st.opacity}`;
        el.style.visibility = st.opacity > 0.002 ? 'visible' : 'hidden';
        el.style.transform = `translate(-50%, calc(-50% + ${st.translateY}px))`;
      }

      // Draw canvas frame
      const drawKey = `${timeline.clip}:${timeline.time.toFixed(3)}:${landing.land.toFixed(
        4
      )}:${W}x${H}`;
      if (needsRedraw || drawKey !== lastDrawnKey) {
        const cv = canvasRef.current;
        const ctx = cv?.getContext('2d');
        if (cv && ctx) {
          ctx.save();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const framePair = decoder.getFramePair(timeline.clip, timeline.time, scrollDir);
          const seamFrame =
            timeline.seamClip && timeline.seamAlpha > 0.005
              ? decoder.getSingleFrame(timeline.seamClip, timeline.seamTime)
              : null;

          renderStoryFrame({
            ctx,
            W,
            H,
            filmRect,
            landing,
            framePair,
            seamFrame,
            seamAlpha: timeline.seamAlpha,
          });
          ctx.restore();
        }
        lastDrawnKey = drawKey;
        needsRedraw = false;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncDimensions);
      lenis.destroy();
      lenisRef.current = null;
      decoder.destroy();
    };
  }, []);

  const openMenu = useCallback((category: MenuCategory) => {
    setMenuCategory(category);
    setMenuOpen(true);
    setNavOpen(false);
    setSearchOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#110E09] text-[#F6EEDC]">
      <Navbar
        cartCount={cartCount}
        onOpenNavDrawer={() => setNavOpen(true)}
        onOpenMenu={openMenu}
        onOpenSearch={() => setSearchOpen(true)}
        onScrollTop={() => scrollToProgress(0, 1.1)}
      />

      <main>
        <section
          id="story"
          ref={storyRef}
          aria-label="داستان اسمش برگر امبر و بان"
          data-testid="scroll-story"
        >
          <div id="stage" ref={stageRef}>
            {/* Layer 1: Line-up plate behind the canvas */}
            <img
              id="plate"
              ref={plateRef}
              src={ASSETS.lineupPlate}
              alt="صف شش برگر دست‌ساز امبر و بان روی پایه‌های سنگی تیره"
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
            />

            {/* Layer 2: Full-stage film canvas */}
            <canvas id="cv" ref={canvasRef} data-testid="story-canvas" />

            {/* Layer 3a: Section 1 UI */}
            <div id="u1" className="ui-layer">
              <div id="s1a" ref={s1aRef}>
                <p className="eb reveal">بخش اول — برگر</p>
                <h1 className="h reveal">
                  برگرهایی که
                  <br />
                  لایه به لایه
                  <br />
                  خلق می‌شوند.
                </h1>
                <button
                  type="button"
                  className="story-btn desktop-only-cta reveal"
                  onClick={() => openMenu('burgers')}
                >
                  <span>سفارش آنلاین</span>
                  <RtlArrowIcon />
                </button>
              </div>

              <div id="s1b" ref={s1bRef}>
                <h2 className="h reveal">
                  اسمش‌شده
                  <br />
                  به سفارش شما.
                </h2>
                <p className="p reveal">
                  گوشت تازهٔ گوساله، مواد اولیهٔ دست‌چین
                  <br />
                  و لایه‌چینی دقیق روی صفحهٔ داغ
                  <br />
                  برای بیشترین عطر و طعم
                  <br />
                  در هر لقمه.
                </p>
                <button
                  type="button"
                  className="story-btn mobile-only-cta"
                  onClick={() => openMenu('burgers')}
                >
                  <span>سفارش آنلاین</span>
                  <RtlArrowIcon />
                </button>
              </div>
            </div>

            {/* Layer 3b: Section 2 UI */}
            <div id="u2" className="ui-layer">
              <div id="s2t" ref={s2tRef}>
                <p className="eb">بخش دوم — ساختار</p>
                <h2 className="h">طعم در تمام لایه‌ها.</h2>
              </div>

              {LAYER_LABELS.map((item, idx) => (
                <div
                  key={item.id}
                  className="lab"
                  ref={(el) => {
                    labelRefs.current[idx] = el;
                  }}
                >
                  <span className="lab-text">{item.labelFa}</span>
                  <span
                    className="lab-line"
                    ref={(el) => {
                      labelLineRefs.current[idx] = el;
                    }}
                  />
                </div>
              ))}

              <button
                type="button"
                ref={arrowPrevRef}
                className="s2-arrow s2-arrow-right"
                aria-label="مرحله قبلی ساختار برگر"
                onClick={() => scrollToProgress(0.3, 1.2)}
              >
                <ChevronRightIcon />
              </button>

              <button
                type="button"
                ref={arrowNextRef}
                className="s2-arrow s2-arrow-left"
                aria-label="مرحله بعدی ساختار برگر"
                onClick={() => scrollToProgress(0.4, 1.2)}
              >
                <ChevronLeftIcon />
              </button>
            </div>

            {/* Layer 3c: Section 3 UI */}
            <div id="u3" className="ui-layer">
              <div id="s3t" ref={s3tRef}>
                <h2 className="h">
                  برگری برای
                  <br />
                  هر سلیقه‌ای.
                </h2>
                <p className="s3-sub">منوی خانه.</p>
                <button
                  type="button"
                  className="story-btn story-btn-filled"
                  onClick={() => openMenu('burgers')}
                >
                  <span>مشاهده منو</span>
                  <RtlArrowIcon />
                </button>
              </div>

              {PLATE_TAGS.map((tag, idx) => (
                <div
                  key={tag.id}
                  className="plate-tag"
                  ref={(el) => {
                    tagRefs.current[idx] = el;
                  }}
                >
                  <span className="plate-tag-word">{tag.labelFa}</span>
                  <span className="plate-tag-tick" />
                </div>
              ))}
            </div>

            {/* Layer 4: Three Slider Dashes */}
            <div id="dash" ref={dashRowRef} aria-hidden="true">
              <span className="dash-bar is-active" ref={dash0Ref} />
              <span className="dash-bar" ref={dash1Ref} />
              <span className="dash-bar" />
            </div>
          </div>
        </section>
      </main>

      <InteractiveOverlays
        menuOpen={menuOpen}
        menuCategory={menuCategory}
        onChangeMenuCategory={setMenuCategory}
        onCloseMenu={() => setMenuOpen(false)}
        navOpen={navOpen}
        onCloseNav={() => setNavOpen(false)}
        searchOpen={searchOpen}
        onCloseSearch={() => setSearchOpen(false)}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((prev) => !prev)}
        onCloseChat={() => setChatOpen(false)}
        cart={cart}
        onUpdateCart={handleUpdateCart}
        onClearCart={handleClearCart}
        onJumpToProgress={(s) => scrollToProgress(s, 1.3)}
      />
    </div>
  );
}
