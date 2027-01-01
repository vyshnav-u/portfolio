import React, { useEffect, useRef, useState } from "react";

const ACCENT = "#140605";

// Opening statement: words go from faint to solid as you scroll (edit freely)
const STATEMENT =
    "I build full-stack web apps with the MERN stack, and I care about the small details that make an interface feel right. Right now I'm interning at Luminar Technolab, learning fast and shipping real projects.";
const STATEMENT_WORDS = STATEMENT.split(" ");

// --- Opening statement timing (desktop only) ---
const INTRO_VH = 560; // total scroll spent on the opening statement
const PRE_VH = 100; // reveal starts this much scroll BEFORE the section is pinned
const PRE_RISE_VH = 40; // text starts this far higher so it floats into view right away
const LIFT_VH = 85; // scroll spent lifting the statement away at the end
const REVEAL_END = 0.9; // words finish at this share of the reveal range

// Smooth wheel scrolling (matches your original About engine)
const SMOOTH_WHEEL = true;
const SMOOTH_WHEEL_EASE = 0.05;
const WHEEL_ACCEL = 0.1;
const WHEEL_ACCEL_REF = 3;
const WHEEL_LINE_PX = 33;

const isMobile = () => window.matchMedia("(max-width: 767px)").matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const ease = (t) => t * t * (3 - 2 * t);

function Statement() {
    const sectionRef = useRef(null);
    const mobileIntroRef = useRef(null);
    const wordRefs = useRef([]);
    const applyRef = useRef(null);
    const [mobileSeen, setMobileSeen] = useState(false);
    const [desktop, setDesktop] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia("(min-width: 768px)");
        const sync = () => setDesktop(mq.matches);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    }, []);

    // Desktop scroll-driven word reveal + lift
    useEffect(() => {
        const root = sectionRef.current;
        if (!root) return;

        let lastY = -1;
        let lastVh = -1;

        const apply = (force = false) => {
            if (isMobile()) return;
            const y = window.scrollY;
            const vh = window.innerHeight;
            if (!force && y === lastY && vh === lastVh) return;
            lastY = y;
            lastVh = vh;

            const rect = root.getBoundingClientRect();
            const introPx = (INTRO_VH / 100) * vh;
            const prePx = (PRE_VH / 100) * vh;
            const liftPx = (LIFT_VH / 100) * vh;
            const ext = -rect.top + prePx;

            const pre = prePx > 0 ? clamp(ext / prePx, 0, 1) : 1;
            const reveal = clamp(ext / (introPx - liftPx + prePx) / REVEAL_END, 0, 1);
            const lift = ease(clamp((-rect.top - (introPx - liftPx)) / liftPx, 0, 1));

            root.style.setProperty("--lift", lift.toFixed(4));
            root.style.setProperty("--reveal", reveal.toFixed(4));
            root.style.setProperty("--drop", ((1 - pre) * PRE_RISE_VH).toFixed(3));

            const words = wordRefs.current;
            const n = STATEMENT_WORDS.length;
            const w = 3 / n;
            for (let k = 0; k < n; k++) {
                const el = words[k];
                if (!el) continue;
                const s = (k / n) * (1 - w);
                const q = clamp((reveal - s) / w, 0, 1);
                const e = 1 - Math.pow(1 - q, 3);
                el.style.opacity = e.toFixed(3);
                el.style.transform = `translate3d(0, ${((1 - e) * 0.5).toFixed(3)}em, 0)`;
            }
        };

        applyRef.current = apply;

        const onScroll = () => apply();
        const onResize = () => apply(true);

        apply(true);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        return () => {
            applyRef.current = null;
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
        };
    }, [desktop]);

    // Inertial wheel scrolling so Statement feels identical to your original About
    useEffect(() => {
        if (!SMOOTH_WHEEL) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!window.matchMedia("(min-width: 768px) and (pointer: fine)").matches) return;

        let cur = window.scrollY;
        let target = cur;
        let raf = 0;
        let last = 0;
        let programmatic = false;
        let wSpeed = 0;
        let lastWheelT = 0;

        const maxScroll = () =>
            Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
        const clampY = (y) => clamp(y, 0, maxScroll());

        const loop = (t) => {
            const dt = Math.min(t - last, 50);
            last = t;
            cur += (target - cur) * (1 - Math.pow(1 - SMOOTH_WHEEL_EASE, dt / 16.67));
            if (Math.abs(target - cur) < 0.3) cur = target;
            window.scrollTo({ top: cur, behavior: "instant" });
            if (applyRef.current) applyRef.current();
            if (cur !== target) {
                raf = requestAnimationFrame(loop);
            } else {
                raf = 0;
                programmatic = false;
            }
        };

        const scrollsInside = (node, dy) => {
            while (node && node !== document.body && node !== document.documentElement) {
                if (node.nodeType === 1) {
                    const st = getComputedStyle(node);
                    if (/(auto|scroll)/.test(st.overflowY) && node.scrollHeight > node.clientHeight + 1) {
                        const atTop = node.scrollTop <= 0;
                        const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
                        if ((dy < 0 && !atTop) || (dy > 0 && !atBottom)) return true;
                    }
                }
                node = node.parentElement;
            }
            return false;
        };

        const onWheel = (e) => {
            if (e.ctrlKey || e.defaultPrevented || e.deltaY === 0) return;
            if (scrollsInside(e.target, e.deltaY)) return;
            e.preventDefault();

            if (!raf) {
                window.scrollTo({ top: window.scrollY, behavior: "instant" });
                cur = target = window.scrollY;
                last = performance.now();
            } else if (programmatic) {
                target = cur;
            }
            programmatic = false;

            const dy =
                e.deltaMode === 1
                    ? e.deltaY * WHEEL_LINE_PX
                    : e.deltaMode === 2
                    ? e.deltaY * window.innerHeight
                    : e.deltaY;

            const now = performance.now();
            const gap = Math.max(now - lastWheelT, 8);
            lastWheelT = now;
            if (gap > 200) wSpeed = 0;
            wSpeed = wSpeed * 0.7 + (Math.abs(dy) / gap) * 0.3;
            const boost = 1 + WHEEL_ACCEL * Math.min(wSpeed / WHEEL_ACCEL_REF, 1);

            target = clampY(target + dy * boost);
            if (!raf) raf = requestAnimationFrame(loop);
        };

        const onScroll = () => {
            const y = window.scrollY;
            if (!raf) {
                cur = target = y;
                return;
            }
            if (Math.abs(y - cur) > 3) {
                cancelAnimationFrame(raf);
                raf = 0;
                programmatic = false;
                cur = target = y;
            }
        };

        window.addEventListener("wheel", onWheel, { passive: false });
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            if (raf) cancelAnimationFrame(raf);
            window.removeEventListener("wheel", onWheel);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    // Mobile: reveal word by word when scrolled into view
    useEffect(() => {
        const el = mobileIntroRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setMobileSeen(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;700;800&display=swap');
        .statement-font {
          font-family: 'Inter Tight', 'Helvetica Neue', Arial, sans-serif;
        }
        @keyframes statement-hint {
          0%, 100% { transform: scaleX(0.3); transform-origin: left; opacity: 0.4; }
          50% { transform: scaleX(1); transform-origin: left; opacity: 1; }
        }
        .statement-hint-line { animation: statement-hint 1.8s ease-in-out infinite; }
        .statement-pin { height: auto; }
        @media (min-width: 768px) {
          .statement-pin { height: ${INTRO_VH}vh; }
        }
        @media (prefers-reduced-motion: reduce) {
          .statement-font * { transition-duration: 0ms !important; transition-delay: 0ms !important; }
          .statement-hint-line { animation: none; }
        }
      `}</style>

            <div className="statement-font" style={{ color: ACCENT }}>
                {/* ---------- Mobile opening statement ---------- */}
                <section
                    ref={mobileIntroRef}
                    aria-label="Statement"
                    className="relative flex min-h-[80vh] flex-col items-center justify-center px-6 py-20 md:hidden"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                "radial-gradient(ellipse 80% 55% at 50% 50%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 100%)",
                        }}
                    />

                    <div className="absolute right-6 top-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-tight">
                        <span>Scroll</span>
                        <span
                            className="statement-hint-line block h-px w-8"
                            style={{ backgroundColor: ACCENT }}
                        />
                    </div>

                    <p className="relative max-w-[22em] text-center text-[clamp(17px,5.2vw,26px)] font-light uppercase leading-[1.3] tracking-[-0.005em]">
                        {STATEMENT_WORDS.map((word, k) => {
                            const n = STATEMENT_WORDS.length;
                            const text = `${k === 0 ? "\u201C" : ""}${word}${k === n - 1 ? "\u201D" : ""}`;
                            return (
                                <React.Fragment key={k}>
                                    <span
                                        className="inline-block"
                                        style={{
                                            opacity: mobileSeen ? 1 : 0,
                                            transform: mobileSeen
                                                ? "translate3d(0, 0, 0)"
                                                : "translate3d(0, 0.5em, 0)",
                                            transition:
                                                "opacity 700ms ease-out, transform 700ms cubic-bezier(0.22,1,0.36,1)",
                                            transitionDelay: mobileSeen ? `${k * 45}ms` : "0ms",
                                            willChange: "opacity, transform",
                                        }}
                                    >
                                        {text}
                                    </span>{" "}
                                </React.Fragment>
                            );
                        })}
                    </p>

                    <div
                        aria-hidden="true"
                        className="absolute bottom-10 left-1/2 h-px w-24 -translate-x-1/2"
                        style={{ backgroundColor: "rgba(20,6,5,0.2)" }}
                    >
                        <div
                            className="h-px"
                            style={{
                                backgroundColor: ACCENT,
                                width: mobileSeen ? "100%" : "0%",
                                transition: "width 2400ms cubic-bezier(0.22,1,0.36,1)",
                                transitionDelay: mobileSeen ? "300ms" : "0ms",
                            }}
                        />
                    </div>
                </section>

                {/* ---------- Desktop scroll-driven opening statement ---------- */}
                {desktop && (
                    <section ref={sectionRef} aria-label="Statement" className="statement-pin relative">
                        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
                            <div
                                className="pointer-events-none flex h-full w-full items-center justify-center overflow-hidden will-change-[clip-path]"
                                style={{
                                    clipPath: "inset(0 0 calc(var(--lift, 0) * 100%) 0)",
                                }}
                            >
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            "radial-gradient(ellipse 55% 50% at 50% 50%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 100%)",
                                    }}
                                />

                                <div className="absolute right-[7vw] top-[5vh] flex items-center gap-3 text-[11px] font-bold uppercase tracking-tight">
                                    <span>Scroll</span>
                                    <span
                                        className="statement-hint-line block h-px w-8"
                                        style={{ backgroundColor: ACCENT }}
                                    />
                                </div>

                                <p
                                    className="relative max-w-[38vw] text-center text-[min(2.4vw,5vh)] font-light uppercase leading-[1.3] tracking-[-0.005em] will-change-transform"
                                    style={{
                                        transform:
                                            "translate3d(0, calc(var(--drop, 0) * -1vh + var(--lift, 0) * -14vh), 0)",
                                    }}
                                >
                                    {STATEMENT_WORDS.map((word, k) => {
                                        const n = STATEMENT_WORDS.length;
                                        const text = `${k === 0 ? "\u201C" : ""}${word}${k === n - 1 ? "\u201D" : ""}`;
                                        return (
                                            <React.Fragment key={k}>
                                                <span
                                                    ref={(el) => {
                                                        wordRefs.current[k] = el;
                                                    }}
                                                    className="inline-block"
                                                    style={{
                                                        opacity: 0,
                                                        transform: "translate3d(0, 0.5em, 0)",
                                                        willChange: "opacity, transform",
                                                    }}
                                                >
                                                    {text}
                                                </span>{" "}
                                            </React.Fragment>
                                        );
                                    })}
                                </p>

                                <div
                                    className="absolute bottom-[9vh] left-1/2 h-px w-[9vw] -translate-x-1/2"
                                    style={{ backgroundColor: "rgba(20,6,5,0.2)" }}
                                >
                                    <div
                                        className="h-px"
                                        style={{
                                            backgroundColor: ACCENT,
                                            width: "calc(var(--reveal, 0) * 100%)",
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

export default Statement;