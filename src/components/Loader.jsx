import React, { useEffect, useRef, useState } from "react";

const MIN_TIME = 1400; // ms, minimum time the loader stays so it never just flashes
const MAX_TIME = 8000; // ms, give up waiting (slow network / broken asset) and show the site anyway
const EXIT_TIME = 900; // ms, curtain lift animation
const BG = "#ffffff";
const INK = "#111111";

const WORD = "LOADING";
const GLYPHS = "01ABCDEF#$%&@!<>/\\+=*?";
const SCRAMBLE_TICK = 42;
const RESOLVE_STEP = 2;

const randChar = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

const preloadImage = (src) =>
    new Promise((resolve) => {
        if (!src) return resolve();
        const img = new Image();
        const done = () =>
            img.decode ? img.decode().catch(() => {}).finally(resolve) : resolve();
        img.onload = done;
        img.onerror = resolve;
        img.src = src;
        if (img.complete) done();
    });

const waitForDomImages = () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    if (!imgs.length) return Promise.resolve();
    return Promise.all(
        imgs.map((img) => {
            if (img.complete) {
                return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
            }
            return new Promise((resolve) => {
                const onEnd = () => {
                    img.removeEventListener("load", onEnd);
                    img.removeEventListener("error", onEnd);
                    if (img.decode) {
                        img.decode().catch(() => {}).finally(resolve);
                    } else {
                        resolve();
                    }
                };
                img.addEventListener("load", onEnd, { once: true });
                img.addEventListener("error", onEnd, { once: true });
            });
        })
    );
};

const waitForDomVideos = () => {
    const videos = Array.from(document.querySelectorAll("video"));
    if (!videos.length) return Promise.resolve();
    return Promise.all(
        videos.map((video) => {
            if (video.readyState >= 2) return Promise.resolve(); // HAVE_CURRENT_DATA
            return new Promise((resolve) => {
                const onReady = () => {
                    cleanup();
                    resolve();
                };
                const cleanup = () => {
                    video.removeEventListener("loadeddata", onReady);
                    video.removeEventListener("canplay", onReady);
                    video.removeEventListener("error", onReady);
                };
                video.addEventListener("loadeddata", onReady, { once: true });
                video.addEventListener("canplay", onReady, { once: true });
                video.addEventListener("error", onReady, { once: true });
            });
        })
    );
};

const waitForWindowLoad = () => {
    if (document.readyState === "complete") return Promise.resolve();
    return new Promise((resolve) => {
        window.addEventListener("load", resolve, { once: true });
    });
};

function Loader({ images = [], prefetch = [], onReveal, onDone }) {
    const [progress, setProgress] = useState(0);
    const [leaving, setLeaving] = useState(false);
    const [text, setText] = useState(WORD);
    const shownRef = useRef(0);
    const scrambleRef = useRef(null);
    const revealedRef = useRef(false);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let tick = 0;
        scrambleRef.current = setInterval(() => {
            const locked = Math.floor(tick / RESOLVE_STEP);
            if (locked >= WORD.length) {
                clearInterval(scrambleRef.current);
                scrambleRef.current = null;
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

        return () => {
            clearInterval(scrambleRef.current);
            scrambleRef.current = null;
        };
    }, []);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        const prevOverscroll = document.documentElement.style.overscrollBehavior;
        document.body.style.overflow = "hidden";
        document.documentElement.style.overscrollBehavior = "none";
        window.scrollTo(0, 0);

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const minTime = reduceMotion ? 300 : MIN_TIME;

        const uniqueImages = [...new Set(images.filter(Boolean))];
        const totalImages = uniqueImages.length;

        let loadedImages = 0;
        let windowLoaded = document.readyState === "complete";
        let fontsReady = false;
        let domMediaReady = false;
        let everythingLoaded = false;
        let raf;
        let exitTimer;
        let finished = false;
        const start = performance.now();

        const imagePromises = uniqueImages.map((src) =>
            preloadImage(src).finally(() => {
                loadedImages += 1;
            })
        );

        const fontsPromise = (document.fonts?.ready ?? Promise.resolve()).then(() => {
            fontsReady = true;
        });

        const windowPromise = waitForWindowLoad().then(() => {
            windowLoaded = true;
        });

        // Run DOM media checks in parallel with window load (not chained after it)
        const domMediaPromise = Promise.all([waitForDomImages(), waitForDomVideos()]).then(
            () => {
                domMediaReady = true;
            }
        );

        Promise.all([...imagePromises, fontsPromise, windowPromise, domMediaPromise]).then(() => {
            everythingLoaded = true;
        });

        const finish = () => {
            if (finished) return;
            finished = true;
            clearInterval(scrambleRef.current);
            scrambleRef.current = null;
            setText(WORD);
            setProgress(100);
            setLeaving(true);

            if (!revealedRef.current) {
                revealedRef.current = true;
                onReveal && onReveal();
            }

            prefetch.forEach((src) => preloadImage(src));

            exitTimer = setTimeout(() => {
                document.body.style.overflow = prevOverflow;
                document.documentElement.style.overscrollBehavior = prevOverscroll;
                onDone && onDone();
            }, EXIT_TIME);
        };

        const tick = (now) => {
            const elapsed = now - start;
            const timedOut = elapsed >= MAX_TIME;
            const minTimeMet = elapsed >= minTime;

            const imgScore = totalImages ? loadedImages / totalImages : 1;
            const windowScore = windowLoaded ? 1 : 0;
            const fontScore = fontsReady ? 1 : 0;
            const domMediaScore = domMediaReady ? 1 : 0;

            const readiness =
                imgScore * 0.45 +
                windowScore * 0.2 +
                fontScore * 0.15 +
                domMediaScore * 0.2;

            const target = timedOut || everythingLoaded ? 1 : Math.min(readiness, 0.96);

            shownRef.current += (target - shownRef.current) * 0.14;
            if (timedOut || (everythingLoaded && shownRef.current > 0.985)) {
                shownRef.current = 1;
            }

            const pct = Math.min(100, Math.round(shownRef.current * 100));
            setProgress((p) => (p === pct ? p : pct));

            if ((everythingLoaded && minTimeMet && shownRef.current >= 1) || timedOut) {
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
            scrambleRef.current = null;
            document.body.style.overflow = prevOverflow;
            document.documentElement.style.overscrollBehavior = prevOverscroll;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
                pointerEvents: leaving ? "none" : "auto",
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