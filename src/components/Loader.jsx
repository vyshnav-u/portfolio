import React, { useEffect, useRef, useState } from "react";

const MIN_TIME = 1400; // ms, minimum time the loader stays so it never just flashes
const MAX_TIME = 8000; // ms, give up waiting (slow network / broken image) and show the site anyway
const EXIT_TIME = 900; // ms, curtain lift animation
const BG = "#ffffff";
const INK = "#111111";

const WORD = "LOADING";
const GLYPHS = "01ABCDEF#$%&@!<>/\\+=*?";
const SCRAMBLE_TICK = 42;
const RESOLVE_STEP = 2;

const randChar = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

const preload = (src) =>
    new Promise((resolve) => {
        const img = new Image();
        img.onload = () =>
            img.decode ? img.decode().catch(() => {}).finally(resolve) : resolve();
        img.onerror = resolve;
        img.src = src;
    });

function Loader({ images = [], prefetch = [], onReveal, onDone }) {
    const [progress, setProgress] = useState(0);
    const [leaving, setLeaving] = useState(false);
    const [text, setText] = useState(WORD);
    const shownRef = useRef(0);
    const scrambleRef = useRef(null);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let tick = 0;
        scrambleRef.current = setInterval(() => {
            const locked = Math.floor(tick / RESOLVE_STEP);
            if (locked >= WORD.length) {
                clearInterval(scrambleRef.current);
                setText(WORD);
                return;
            }
            let out = "";
            for (let i = 0; i < WORD.length; i++) {
                out += i < locked ? WORD[i] : randChar();
            }
            setText(out);
            tick += 1;
        }, SCRAMBLE_TICK);

        return () => clearInterval(scrambleRef.current);
    }, []);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        const prevOverscroll = document.documentElement.style.overscrollBehavior;
        document.body.style.overflow = "hidden";
        document.documentElement.style.overscrollBehavior = "none";
        window.scrollTo(0, 0);

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const minTime = reduceMotion ? 300 : MIN_TIME;

        const total = images.length;
        let loaded = 0;
        let fontsOk = false;
        let raf;
        let exitTimer;
        let finished = false;
        const start = performance.now();

        images.forEach((src) =>
            preload(src).then(() => {
                loaded += 1;
            })
        );
        (document.fonts?.ready ?? Promise.resolve()).then(() => (fontsOk = true));

        const finish = () => {
            if (finished) return;
            finished = true;
            clearInterval(scrambleRef.current);
            setText(WORD);
            setProgress(100);
            setLeaving(true);
            onReveal && onReveal();
            prefetch.forEach((src) => preload(src));
            exitTimer = setTimeout(() => onDone && onDone(), EXIT_TIME);
        };

        const tick = (now) => {
            const elapsed = now - start;
            const imgRatio = total ? loaded / total : 1;
            const real = Math.min(imgRatio, fontsOk ? 1 : 0.95);
            const timed = Math.min(elapsed / minTime, 1);
            const timedOut = elapsed > MAX_TIME;
            const target = timedOut ? 1 : Math.min(real, timed);

            shownRef.current += (target - shownRef.current) * 0.12;
            const pct = Math.min(100, Math.round(shownRef.current * 100));
            setProgress((p) => (p === pct ? p : pct));

            if (target >= 1 && shownRef.current > 0.995) {
                finish();
                return;
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(exitTimer);
            clearInterval(scrambleRef.current);
            document.body.style.overflow = prevOverflow;
            document.documentElement.style.overscrollBehavior = prevOverscroll;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (leaving) {
            document.body.style.overflow = "";
            document.documentElement.style.overscrollBehavior = "";
        }
    }, [leaving]);

    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={`Loading ${progress}%`}
            className="loader-font fixed inset-0 z-[200] overflow-hidden will-change-transform"
            style={{
                backgroundColor: BG,
                color: INK,
                transform: leaving ? "translateY(-100%)" : "translateY(0)",
                transition: `transform ${EXIT_TIME}ms cubic-bezier(.76,0,.24,1)`,
            }}
        >
            <style>{`
                .loader-font {
                    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
                }
            `}</style>

            <div className="flex items-center justify-between px-5 pt-5 md:px-8 md:pt-6">
                <span
                    className="text-xs font-bold tracking-tight md:text-sm"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                    ysh.
                </span>
                <span
                    aria-hidden="true"
                    className="text-xs font-semibold tabular-nums md:text-sm"
                >
                    {String(progress).padStart(3, "0")}%
                </span>
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3.5 px-6">
                <span
                    aria-hidden="true"
                    className="text-xs font-bold uppercase tracking-[0.35em] md:text-xl"
                    style={{ minWidth: "9ch", textAlign: "center" }}
                >
                    {text}
                </span>

                <div className="h-px w-36 overflow-hidden bg-zinc-200 md:w-48">
                    <div
                        className="h-full bg-zinc-950 transition-[width] duration-150 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <span className="text-[11px] tracking-wide text-zinc-500">
                    {leaving ? "Opening portfolio" : "Preparing visuals"}
                </span>
            </div>
        </div>
    );
}

export default Loader;