import React, { useEffect, useRef, useState } from "react";

const STICKY_TOP = 76; // navbar height, same as About
const STAY_VH = 5; // extra pinned scroll per project (desktop only). Higher = the section stays longer

const shots = (folder, ...names) => names.map((n) => `/projects/${folder}/${n}.png`);
const project = (id, name, category, repo, gallery) => ({
  id,
  name,
  category,
  link: repo ? `https://github.com/vyshnav-u/${repo}` : "",
  img: gallery[0],
  gallery,
});

const projects = [
  project(1, "BookStore Page", "Web", "bookstore-frontend", shots("BOOKSTORE", "BOOSTORE Home", "BOOKSTORE Footer")),
  project(2, "E-Fit Fitness Training Page", "Web", "E-FIT-frontend", shots("E-FIT", "EFIT Home", "EFIT List", "EFIT Footer")),
  project(3, "Retro Casette Page", "Web", "number-guess", shots("RETRO", "RETRO Hero", "RETRO About")),
  project(4, "Product Page", "App", "stacks-library", shots("PRODUCT PAGE", "PRODUCT Home", "PRODUCT Product", "PRODUCT Order")),
  project(5, "Flow Landing Page", "Branding", "", shots("FLOW", "FLOW Home", "FLOW Overview")),
  project(6, "Movie Page", "App", "movie-app", shots("MOVIE", "MOVIE App", "MOVIE About")),
];

const categories = ["See All", ...new Set(projects.map((p) => p.category))];

const pad = (n, len = 2) => String(n).padStart(len, "0");
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

function Work() {
  const pinRef = useRef(null); // tall wrapper that gives the section its "stay"
  const listRef = useRef(null);
  const rowRefs = useRef({});

  const [filter, setFilter] = useState("See All");
  const [hovered, setHovered] = useState(null); // set by the mouse
  const [autoIndex, setAutoIndex] = useState(null); // set by scrolling while pinned
  const [open, setOpen] = useState(false);
  const [y, setY] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);

  const visible = filter === "See All" ? projects : projects.filter((p) => p.category === filter);

  const autoId = autoIndex !== null && visible[autoIndex] ? visible[autoIndex].id : null;
  const activeId = hovered ?? autoId; // mouse wins, otherwise the scroll picks
  const current = projects.find((p) => p.id === activeId);
  const shownIndex = visible.findIndex((p) => p.id === activeId);

  // Scroll progress while the section is pinned -> which project is highlighted
  useEffect(() => {
    const el = pinRef.current;
    if (!el) return;

    const onScroll = () => {
      if (window.matchMedia("(max-width: 767px)").matches) {
        setAutoIndex(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      const total = rect.height - (window.innerHeight - STICKY_TOP);
      if (total <= 0) return;
      const p = clamp((STICKY_TOP - rect.top) / total, 0, 1);
      const n = visible.length;
      // before the section is pinned nothing is highlighted
      const idx = rect.top > STICKY_TOP ? null : clamp(Math.floor(p * n), 0, n - 1);
      setAutoIndex((prev) => (prev === idx ? prev : idx));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [visible.length]);

  // When the scroll (not the mouse) picks a row, slide the preview to that row
  useEffect(() => {
    if (hovered !== null || autoId === null) return;
    const row = rowRefs.current[autoId];
    const list = listRef.current;
    if (!row || !list) return;
    const r = row.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    setY(r.top - l.top + r.height / 2);
  }, [autoId, hovered, filter]);

  const handleMove = (e) => {
    if (open || !listRef.current || hovered === null) return;
    const rect = listRef.current.getBoundingClientRect();
    setY(e.clientY - rect.top);
  };

  const handleListLeave = () => {
    setHovered(null); // falls back to the row the scroll picked
    setOpen(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap');

        .work-font { font-family: 'Inter Tight', 'Plus Jakarta Sans', sans-serif; }

        .work-pin { height: auto; }
        @media (min-width: 768px) {
          .work-pin { height: calc(100vh - ${STICKY_TOP}px + var(--n, 6) * ${STAY_VH}vh); }
          .work-stick { position: sticky; top: ${STICKY_TOP}px; height: calc(100vh - ${STICKY_TOP}px); }
        }

        @keyframes rowIn {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes galIn {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }

        .row-in { animation: rowIn 0.5s ease-out both; }
        .gal-in { animation: galIn 0.5s ease-out both; }
      `}</style>

      {/* Tall wrapper: gives the section scroll distance, so it stays on screen */}
      <div ref={pinRef} className="work-pin work-font relative bg-white text-[#141518]" style={{ "--n": visible.length }}>
        <section id="work" className="work-stick px-3 md:flex md:flex-col md:px-7">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col py-4 md:h-full md:py-6">
            {/* TOP INFO BAR */}
            <div className="flex flex-col gap-2 border-b border-stone-200 pb-4 md:flex-row md:items-end md:justify-between">
              <h2 className="text-2xl tracking-tight md:text-4xl">Selected work.</h2>
              <span className="text-[13px] text-stone-500">
                {shownIndex >= 0 && (
                  <span className="hidden md:inline">
                    {pad(shownIndex + 1)} / {pad(visible.length)} ·{" "}
                  </span>
                )}
                Scroll to browse, click to visit on GitHub
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:min-h-0 md:flex-1 md:grid-cols-[200px_1fr] md:grid-rows-1 md:gap-10">
              {/* LEFT: FILTERS + TOTAL */}
              <aside className="flex flex-col justify-between pt-6 md:h-full">
                <ul className="flex flex-row flex-wrap gap-2 text-[13px] md:flex-col md:items-start">
                  {categories.map((cat) => (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => {
                          setFilter(cat);
                          setHovered(null);
                        }}
                        className={`cursor-pointer rounded-md px-3 py-1.5 transition-colors ${
                          filter === cat ? "bg-[#141518] text-white" : "bg-stone-100 text-stone-500 hover:text-stone-900"
                        }`}
                      >
                        {cat}
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="hidden md:block">
                  <p className="mb-3 text-[13px] text-stone-500">Total work</p>
                  <div className="leading-[0.8] tracking-[-0.04em]" style={{ fontSize: "min(110px, 13vh)" }}>
                    {visible.length}
                  </div>
                </div>
              </aside>

              {/* RIGHT: PROJECT LIST */}
              <div ref={listRef} className="relative pb-10 pt-6 md:pb-0" onMouseMove={handleMove} onMouseLeave={handleListLeave}>
                {/* FLOATING IMAGE PREVIEW (square corners) */}
                <div
                  className="absolute right-[8%] top-0 z-30 hidden md:block"
                  onMouseEnter={() => setOpen(true)}
                  onMouseLeave={() => setOpen(false)}
                  style={{
                    width: open ? 560 : 260,
                    height: open ? 430 : 325,
                    transform: `translateY(${y}px) translateY(-50%)`,
                    transition:
                      "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), width 0.5s cubic-bezier(0.22, 1, 0.36, 1), height 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s",
                    opacity: activeId === null ? 0 : 1,
                    pointerEvents: activeId === null ? "none" : "auto",
                  }}
                >
                  <div className="relative h-full w-full overflow-hidden bg-[#1c1d21] shadow-2xl">
                    {/* CLOSED STATE: PROJECT PREVIEW */}
                    <a
                      href={current?.link || undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`absolute inset-0 transition-opacity duration-300 ${open ? "pointer-events-none opacity-0" : "opacity-100"}`}
                    >
                      {projects.map((p) => (
                        <img
                          key={p.id}
                          src={p.img}
                          alt={p.name}
                          className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out ${
                            activeId === p.id ? "scale-100 opacity-100" : "scale-110 opacity-0"
                          }`}
                        />
                      ))}
                      <span className="absolute bottom-3 left-3 bg-[#141518] px-3 py-1.5 text-[11px] text-white">
                        Hover to open collection
                      </span>
                    </a>

                    {/* OPEN STATE: PROJECT GALLERY */}
                    {open && current && (
                      <div className="absolute inset-0 flex flex-col gap-3 bg-[#141518] p-3 text-white">
                        <div className="flex items-center justify-between px-1 text-[13px]">
                          <span>{current.name}</span>
                          {current.link && (
                            <a href={current.link} target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-white">
                              GitHub ↗
                            </a>
                          )}
                        </div>
                        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2">
                          {current.gallery.map((src, i) => (
                            <button
                              key={src}
                              type="button"
                              onClick={() => setSelectedImage(src)}
                              className="gal-in h-full w-full cursor-zoom-in overflow-hidden"
                              style={{ animationDelay: `${i * 80}ms` }}
                            >
                              <img src={src} alt={`${current.name} ${i + 1}`} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* PROJECT ROWS */}
                <div key={filter} className="relative z-10">
                  {visible.map((p, i) => {
                    const isActive = activeId === p.id;
                    return (
                      <a
                        key={p.id}
                        ref={(el) => {
                          rowRefs.current[p.id] = el;
                        }}
                        href={p.link || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() => setHovered(p.id)}
                        className={`row-in grid grid-cols-[50px_1fr_20px] items-center rounded-lg px-4 py-3.5 text-sm transition-colors duration-300 md:grid-cols-[1fr_1fr_20px] ${
                          isActive ? "bg-[#141518] text-white" : "border-b border-stone-200"
                        }`}
                        style={{ animationDelay: `${i * 40}ms` }}
                      >
                        <span className="text-stone-400">{pad(p.id)}</span>
                        <span>{p.name}</span>
                        <span className="text-right">{p.link ? "↗" : ""}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FULLSCREEN IMAGE VIEWER */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#141518]/95 p-4 md:p-10" onClick={() => setSelectedImage(null)}>
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-6 top-5 z-10 text-4xl font-light text-white hover:opacity-50"
            aria-label="Close image preview"
          >
            ×
          </button>
          <img
            src={selectedImage}
            alt="Full screen project preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}

export default Work;