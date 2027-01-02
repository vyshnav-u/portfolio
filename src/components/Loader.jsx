import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

const MIN_TIME = 1400;
const EXIT_TIME = 900;
const VIDEO_TIMEOUT = 10000;
const MAX_RETRIES = 3;
const BG = "#ffffff";
const INK = "#111111";

const WORD = "LOADING";
const GLYPHS = "01ABCDEF#$%&@!<>/\\+=*?";
const SCRAMBLE_TICK = 42;
const RESOLVE_STEP = 2;

const randChar = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const nextPaint = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

// Keeps loaded images in memory so they are ready when the page shows them
const imageCache = new Map();

const toAbsoluteUrl = (src) => {
  if (!src) return "";
  try {
    return new URL(src, document.baseURI).href;
  } catch {
    return src;
  }
};

// Resolves true only when the file is fully downloaded (and decoded where supported)
const loadOnce = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const done = () => {
        imageCache.set(url, img);
        resolve(true);
      };
      if (typeof img.decode === "function") {
        img.decode().then(done, done); // some SVGs reject decode() even though they loaded
      } else {
        done();
      }
    };
    img.onerror = () => resolve(false);
    img.src = url;
  });

const preloadImage = async (src) => {
  const url = toAbsoluteUrl(src);
  if (!url || imageCache.has(url)) return true;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (await loadOnce(url)) return true;
    if (attempt < MAX_RETRIES) await wait(600 * (attempt + 1));
  }
  console.warn("Loader: image failed to load:", url);
  return false;
};

// Makes sure the <img> already on the page is downloaded and ready to paint
const readyDomImage = async (img) => {
  // A broken <img> never retries by itself, so reassign its source
  if (img.complete && img.naturalWidth === 0) {
    const src = img.getAttribute("src");
    if (src) img.src = src;
  }

  if (!img.complete) {
    await new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  }

  if (typeof img.decode === "function") {
    await img.decode().catch(() => {});
  }
};

// Loads the `images` prop plus every <img> in the DOM, including ones added later
const loadAllImages = async (images, onProgress, isCancelled) => {
  const results = new Map(); // url -> promise of true/false
  let settled = 0;

  const track = (src) => {
    const url = toAbsoluteUrl(src);
    if (!url || results.has(url)) return;
    const promise = preloadImage(url).then((ok) => {
      if (ok) settled += 1;
      onProgress(settled, results.size);
      return ok;
    });
    results.set(url, promise);
  };

  images.filter(Boolean).forEach(track);

  let previousSize = -1;
  let domImages = [];

  // Repeat until a pass finds no new images
  while (previousSize !== results.size && !isCancelled()) {
    previousSize = results.size;

    domImages = Array.from(document.querySelectorAll("img")).filter(
      (img) => img.currentSrc || img.getAttribute("src")
    );
    domImages.forEach((img) => {
      img.loading = "eager";
      track(img.currentSrc || img.src);
    });

    await Promise.all(results.values());
    await nextPaint();
  }

  const outcomes = await Promise.all(results.values());
  const failed = outcomes.filter((ok) => !ok).length;

  if (!failed && !isCancelled()) {
    await Promise.all(domImages.map(readyDomImage));
  }

  return failed;
};

const waitForDomVideos = () =>
  Promise.all(
    Array.from(document.querySelectorAll("video")).map((video) => {
      if (video.readyState >= 2) return Promise.resolve();
      return new Promise((resolve) => {
        video.addEventListener("loadeddata", resolve, { once: true });
        video.addEventListener("error", resolve, { once: true });
        setTimeout(resolve, VIDEO_TIMEOUT);
      });
    })
  );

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
  const [failedCount, setFailedCount] = useState(0);
  const [attempt, setAttempt] = useState(0);

  const shownRef = useRef(0);
  const scrambleRef = useRef(null);
  const revealedRef = useRef(false);
  const doneCalledRef = useRef(false);
  const exitFallbackRef = useRef(null);
  const prevStylesRef = useRef(null);

  const restoreScroll = () => {
    const prev = prevStylesRef.current;
    if (!prev) return;
    document.documentElement.style.overflow = prev.rootOverflow;
    document.documentElement.style.overscrollBehavior = prev.overscroll;
    document.body.style.overflow = prev.bodyOverflow;
    prevStylesRef.current = null;
  };

  const completeExit = () => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    clearTimeout(exitFallbackRef.current);
    restoreScroll();
    onDone && onDone();
  };

  useLayoutEffect(() => {
    const root = document.documentElement;
    prevStylesRef.current = {
      rootOverflow: root.style.overflow,
      overscroll: root.style.overscrollBehavior,
      bodyOverflow: document.body.style.overflow,
    };

    root.style.overflow = "hidden";
    root.style.overscrollBehavior = "none";
    document.body.style.overflow = "hidden";

    return () => {
      clearTimeout(exitFallbackRef.current);
      restoreScroll();
    };
  }, []);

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
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minTime = reduceMotion ? 300 : MIN_TIME;

    let cancelled = false;
    let imageRatio = 0;
    let everythingLoaded = false;
    let raf;
    const start = performance.now();

    const finish = () => {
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

      exitFallbackRef.current = setTimeout(completeExit, EXIT_TIME + 120);
    };

    const loadEverything = async () => {
      await waitForWindowLoad();
      const [failed] = await Promise.all([
        loadAllImages(
          images,
          (loaded, total) => {
            imageRatio = total ? loaded / total : 1;
          },
          () => cancelled
        ),
        waitForDomVideos(),
        document.fonts?.ready ?? Promise.resolve(),
      ]);

      if (cancelled) return;

      if (failed) {
        cancelAnimationFrame(raf);
        setFailedCount(failed);
        return;
      }
      everythingLoaded = true;
    };

    const tick = (now) => {
      const target = everythingLoaded ? 1 : imageRatio * 0.96;

      shownRef.current += (target - shownRef.current) * 0.14;
      if (everythingLoaded && shownRef.current > 0.985) shownRef.current = 1;

      const pct = Math.round(shownRef.current * 100);
      setProgress(everythingLoaded ? pct : Math.min(pct, 99));

      if (everythingLoaded && shownRef.current >= 1 && now - start >= minTime) {
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    loadEverything();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const handleRetry = () => {
    setFailedCount(0);
    setAttempt((n) => n + 1);
  };

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && e.propertyName === "transform" && leaving) {
      completeExit();
    }
  };

  let message = "Kindly please wait for the web images to load";
  if (leaving) message = "Opening portfolio";
  if (failedCount) {
    message = `${failedCount} image${failedCount > 1 ? "s" : ""} could not load. Check your connection.`;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={failedCount ? message : `Loading ${progress}%`}
      onTransitionEnd={handleTransitionEnd}
      className="loader-font fixed inset-0 z-[200] overflow-hidden"
      style={{
        backgroundColor: BG,
        color: INK,
        opacity: 1,
        isolation: "isolate",
        transform: leaving ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
        transition: leaving
          ? `transform ${EXIT_TIME}ms cubic-bezier(.76,0,.24,1)`
          : "none",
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
        <span aria-hidden="true" className="text-xs font-semibold tabular-nums md:text-sm">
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

        <span className="text-center text-[11px] tracking-wide text-zinc-500">
          {message}
        </span>

        {failedCount > 0 && (
          <button
            type="button"
            onClick={handleRetry}
            className="border border-zinc-950 px-4 py-1.5 text-[11px] font-bold tracking-wide hover:bg-zinc-950 hover:text-white"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

export default Loader;