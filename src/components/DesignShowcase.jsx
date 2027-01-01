import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
// npm i three
import * as THREE from "three";

// Edit the text freely. Optional: role, tools, platform, images: ["/a.png", "/b.png"]
const images = [
  {
    src: "/projects/E-FIT/EFIT Home.png",
    name: "EFIT Home page",
    title: "Fitness training, made clear.",
    about: "A home page for a fitness training website. It introduces the programme and leads visitors on to explore the training options.",
  },
  
  {
    src: "/projects/BOOKSTORE/BOOSTORE Home.png",
    name: "Landing Page",
    title: "Find your next read.",
    about: "The home page of an online bookstore, laid out so books are easy to browse.",
  },
  {
    src: "/projects/RETRO/RETRO Hero.png",
    name: "RETRO Hero Design",
    title: "Old sound, new screen.",
    about: "A hero section inspired by retro cassettes, setting the mood with type and imagery.",
  },
  {
    src: "/projects/BOOKSTORE/BOOKSTORE Footer.png",
    name: "Book Store Footer",
    title: "A tidy place to end.",
    about: "The bookstore footer, grouping links and details so they are quick to scan.",
  },
  {
    src: "/projects/RETRO/RETRO About.png",
    name: "Typography Study",
    title: "Letting type do the talking.",
    about: "An about section that explores hierarchy, scale and spacing through typography.",
  },
];

const INK = "#140605";
const RED = "#e0301e";

const AUTO_SPEED = 40; // px per second the strip drifts on its own
const DRAG_THRESHOLD = 5; // px before a press counts as a drag
const EDGE_SCALE = 2.3; // how much bigger frames are at the screen edges
const ARC = 0.75; // radians from the centre to each screen edge
const TEX_W = 512;
const TEX_H = 440;

// Paints one film frame: dark body, picture in the window, sprocket holes punched out
function paintFrame(canvas, img, body) {
  const ctx = canvas.getContext("2d");
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, TEX_W, TEX_H);
  ctx.fillStyle = body;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  const wx = 12;
  const wy = 50;
  const ww = TEX_W - 24;
  const wh = TEX_H - 100;
  if (img && img.naturalWidth) {
    const s = Math.max(ww / img.naturalWidth, wh / img.naturalHeight);
    const sw = ww / s;
    const sh = wh / s;
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, 0, sw, sh, wx, wy, ww, wh);
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(wx, wy, ww, wh);
  }

  ctx.globalCompositeOperation = "destination-out";
  const pitch = TEX_W / 12;
  const hw = pitch * 0.46;
  const hh = 22;
  for (let i = 0; i < 12; i++) {
    const hx = i * pitch + (pitch - hw) / 2;
    for (const hy of [14, TEX_H - 14 - hh]) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(hx, hy, hw, hh, 4);
      else ctx.rect(hx, hy, hw, hh);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

const CLOSE_MS = 350;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500&display=swap');
.dm { font-family: 'Inter Tight', 'Plus Jakarta Sans', sans-serif; font-weight: 400; -webkit-font-smoothing: antialiased; }
.dm * { scrollbar-width: none; }
.dm *::-webkit-scrollbar { display: none; }
.dm-bg { background: rgba(0,0,0,.7); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); animation: dmFade .35s ease both; }
.dm-card { animation: dmPop .75s cubic-bezier(.3,.7,.3,1) both; }
.dm-rise { animation: dmRise .6s cubic-bezier(.22,1,.36,1) both; }
.dm-out .dm-bg { animation: dmFadeOut ${CLOSE_MS}ms ease both; }
.dm-out .dm-card { animation: dmFadeOut ${CLOSE_MS}ms ease both; }
@keyframes dmFadeOut { from { opacity: 1 } to { opacity: 0 } }
@keyframes dmFade { from { opacity: 0 } to { opacity: 1 } }
@keyframes dmPop {
  0%   { opacity: 0; transform: scale(.08,.05); border-radius: 50%; }
  45%  { opacity: 1; transform: scale(1.035,.96); border-radius: 56px; }
  65%  { transform: scale(.98,1.022); border-radius: 26px; }
  82%  { transform: scale(1.008,.994); border-radius: 14px; }
  100% { opacity: 1; transform: scale(1); border-radius: 16px; }
}
@keyframes dmRise { from { opacity: 0; transform: translateY(32px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .dm-card, .dm-rise { animation-name: dmFade; } }
`;

function DesignModal({ item, items, onChange, onClose }) {
  const [closing, setClosing] = useState(false);
  const origin = useRef("50% 50%"); // where you pressed, so the card pops out of that spot
  const timer = useRef(0);
  const paneRef = useRef(null);

  useEffect(() => {
    // load every picture early so switching never flashes
    items.forEach((it) => (it.images || [it.src]).forEach((src) => (new Image().src = src)));
  }, [items]);

  useEffect(() => {
    if (paneRef.current) paneRef.current.scrollTop = 0;
  }, [item]);
  const isOpen = Boolean(item);

  useEffect(() => {
    const remember = (e) => {
      if (document.querySelector(".dm")) return; // keep the spot that opened the card
      origin.current = `${(e.clientX / window.innerWidth) * 100}% ${(e.clientY / window.innerHeight) * 100}%`;
    };
    window.addEventListener("pointerdown", remember, true);
    return () => window.removeEventListener("pointerdown", remember, true);
  }, []);

  const close = () => {
    if (timer.current) return;
    setClosing(true);
    timer.current = setTimeout(() => {
      timer.current = 0;
      setClosing(false);
      onClose();
    }, CLOSE_MS);
  };

  const step = (dir) => {
    const i = items.indexOf(item);
    onChange(items[(i + dir + items.length) % items.length]);
  };

  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!item) return null;

  const meta = [
    ["Role", item.role || "Front-end design"],
    ["Tools", item.tools],
    ["Platform", item.platform || "Web"],
  ].filter(([, value]) => value);

  const pill = "cursor-pointer rounded-lg bg-white px-4 py-2 text-xs text-[#141518] shadow-lg transition-transform hover:scale-105 active:scale-95";

  return createPortal(
    <div className={`dm fixed inset-0 z-[9999] ${closing ? "dm-out" : ""}`} role="dialog" aria-modal="true" aria-label={item.name}>
      <style>{css}</style>
      <div className="dm-bg absolute inset-0" onClick={close} />

      <div
        className="dm-card absolute inset-3 flex flex-col overflow-y-auto rounded-2xl border border-white/10 bg-[#141518] text-white shadow-2xl md:inset-x-16 md:inset-y-14 md:flex-row md:overflow-hidden"
        style={{ transformOrigin: origin.current }}
      >
        <aside className="flex shrink-0 flex-col p-6 md:w-[36%] md:overflow-y-auto md:p-12">
          <button type="button" autoFocus onClick={close} aria-label="Close" className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-transform hover:rotate-90">
            ✕
          </button>
          <div className="dm-rise mt-8">
            <span className="inline-block rounded-md bg-white/10 px-3 py-1.5 text-[13px]">
              <sup className="mr-1.5">{items.indexOf(item) + 1}</sup>
              {item.name}
            </span>
            <h2 className="mt-4 text-3xl leading-tight tracking-tight md:text-[40px]">{item.title || item.name}</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-stone-400">{item.about}</p>
          </div>
          <dl className="dm-rise mt-8 flex flex-wrap gap-x-4 gap-y-2 text-[13px] md:mt-auto md:pt-8" style={{ animationDelay: ".12s" }}>
            {meta.map(([label, value]) => (
              <div key={label} className="flex gap-1.5 border-r border-white/10 pr-4 last:border-0">
                <dt className="text-stone-500">{label}:</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </aside>

        <div className="relative flex min-h-0 flex-1 flex-col">
          <div ref={paneRef} className="flex-1 space-y-8 p-4 md:overflow-y-auto md:p-12 md:pl-0">
            {(item.images || [item.src]).map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${item.name} ${i + 1}`}
                className="dm-rise w-full rounded-xl bg-white/5"
                style={{ animationDelay: `${0.15 + i * 0.1}s` }}
              />
            ))}
          </div>
          <div className="sticky bottom-3 flex justify-center gap-2 pb-2 md:absolute md:inset-x-0 md:bottom-6 md:pb-0">
            <button type="button" onClick={() => step(-1)} className={pill}>← Previous work</button>
            <button type="button" onClick={() => step(1)} className={pill}>Next work →</button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function DesignShowcase({ background = "transparent", className = "" }) {
  const [selected, setSelected] = useState(null);
  const [hoverName, setHoverName] = useState("");

  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const labelRef = useRef(null);

  // One continuous curved band of film built in WebGL
  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 1, 60000);
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    tilt.add(spin);
    scene.add(tilt);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const tmp = new THREE.Vector3();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // one texture per picture, in a dark and a red (hover) version
    const sets = images.map((item) => {
      const make = (body) => {
        const c = document.createElement("canvas");
        c.width = TEX_W;
        c.height = TEX_H;
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return { c, t, body };
      };
      const set = { ink: make(INK), red: make(RED), img: new Image() };
      paintFrame(set.ink.c, null, INK);
      paintFrame(set.red.c, null, RED);
      set.img.onload = () => {
        for (const v of [set.ink, set.red]) {
          paintFrame(v.c, set.img, v.body);
          v.t.needsUpdate = true;
        }
      };
      set.img.src = encodeURI(item.src);
      return set;
    });

    let meshes = [];
    let R = 1000;
    let dTheta = 0.1;
    let frameH = 100;
    let vw = 1;
    let H = 300;
    let angle = 0;
    let vel = 0;
    let dragging = false;
    let moved = false;
    let hoverIdx = -1;
    let startX = 0;
    let lastX = 0;
    let lastT = 0;

    const disposeRing = () => {
      for (const m of meshes) {
        spin.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      }
      meshes = [];
    };

    const build = () => {
      disposeRing();
      hoverIdx = -1;
      vw = box.clientWidth || 1;

      const pxF = vw >= 768 ? 144 : vw >= 640 ? 128 : 112;
      frameH = pxF * (TEX_H / TEX_W);

      const n = images.length;
      const wanted = Math.max(vw, 700) / 2 / EDGE_SCALE / Math.sin(ARC);
      const F = Math.max(1, Math.round((Math.PI * 2 * wanted) / pxF / n)) * n;
      dTheta = (Math.PI * 2) / F;
      R = pxF / dTheta;

      const D = (R * (1 - Math.cos(ARC)) * EDGE_SCALE) / (EDGE_SCALE - 1);
      H = Math.ceil(frameH * EDGE_SCALE + 90);

      renderer.setSize(vw, H, false);
      box.style.height = `${H}px`;

      camera.aspect = vw / H;
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(H / 2 / D));
      camera.position.set(0, 0, D);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      tilt.position.set(0, 0, R);

      for (let k = 0; k < F; k++) {
        const geo = new THREE.CylinderGeometry(R, R, frameH, 10, 1, true, k * dTheta, dTheta);
        geo.scale(-1, 1, 1);
        const mat = new THREE.MeshBasicMaterial({ map: sets[k % n].ink.t, transparent: true, side: THREE.FrontSide });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.index = k;
        spin.add(mesh);
        meshes.push(mesh);
      }
    };

    build();

    let lastW = box.clientWidth;
    const ro = new ResizeObserver(() => {
      const w = box.clientWidth;
      if (w === lastW) return;
      lastW = w;
      build();
    });
    ro.observe(box);

    const autoSpeed = () => (reduce || hoverIdx >= 0 ? 0 : AUTO_SPEED / R);
    vel = autoSpeed();

    const pick = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      scene.updateMatrixWorld(true);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(spin.children, false)[0];
      return hit ? hit.object.userData.index : -1;
    };

    const setHover = (idx) => {
      if (idx === hoverIdx) return;
      if (hoverIdx >= 0 && meshes[hoverIdx]) meshes[hoverIdx].material.map = sets[hoverIdx % images.length].ink.t;
      hoverIdx = idx;
      if (idx >= 0 && meshes[idx]) meshes[idx].material.map = sets[idx % images.length].red.t;
      setHoverName(idx >= 0 ? images[idx % images.length].name : "");
    };

    const onDown = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = lastX = e.clientX;
      lastT = performance.now();
    };

    const onMove = (e) => {
      if (dragging) {
        if (!moved) {
          if (Math.abs(e.clientX - startX) < DRAG_THRESHOLD) return;
          moved = true;
          setHover(-1);
          canvas.style.cursor = "grabbing";
          canvas.setPointerCapture?.(e.pointerId);
        }
        const now = performance.now();
        const dx = e.clientX - lastX;
        const dt = Math.max(now - lastT, 1);
        angle += dx / R;
        vel = vel * 0.6 + (dx / R / dt) * 1000 * 0.4;
        lastX = e.clientX;
        lastT = now;
        return;
      }
      if (e.pointerType === "mouse") setHover(pick(e));
    };

    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "grab";
      if (canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      if (!moved && e.type === "pointerup") {
        const idx = pick(e);
        if (idx >= 0) setSelected(images[idx % images.length]);
      }
    };

    const onLeave = (e) => {
      if (!dragging && e.pointerType === "mouse") setHover(-1);
    };

    canvas.style.cursor = "grab";
    const events = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp, pointerleave: onLeave };
    for (const [type, fn] of Object.entries(events)) canvas.addEventListener(type, fn);

    let raf = 0;
    let prev = performance.now();

    const tick = (now) => {
      const dt = Math.min(now - prev, 50);
      prev = now;

      if (!dragging) {
        vel += (autoSpeed() - vel) * Math.min(dt / 500, 1);
        angle += (vel * dt) / 1000;
      }
      spin.rotation.y = -angle;

      for (const m of meshes) {
        const target = hoverIdx < 0 || m.userData.index === hoverIdx ? 1 : 0.45;
        m.material.opacity += (target - m.material.opacity) * Math.min(dt / 150, 1);
      }

      const label = labelRef.current;
      if (label) {
        if (hoverIdx >= 0 && vw >= 768 && meshes[hoverIdx]) {
          tilt.updateMatrixWorld(true);
          const th = (hoverIdx + 0.5) * dTheta;
          tmp.set(-R * Math.sin(th), frameH / 2, R * Math.cos(th));
          meshes[hoverIdx].localToWorld(tmp);
          tmp.project(camera);
          const px = (tmp.x * 0.5 + 0.5) * vw;
          const py = (-tmp.y * 0.5 + 0.5) * H;
          label.style.transform = `translate(${px}px, ${py - 10}px) translate(-50%, -100%)`;
          label.style.opacity = "1";
        } else {
          label.style.opacity = "0";
        }
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      for (const [type, fn] of Object.entries(events)) canvas.removeEventListener(type, fn);
      disposeRing();
      for (const s of sets) {
        s.ink.t.dispose();
        s.red.t.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <div
        ref={boxRef}
        className={`relative w-full min-w-0 max-w-full select-none overflow-hidden ${className}`}
        style={{ background }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full"
          style={{ touchAction: "pan-y", background: "transparent" }}
          aria-label="Design showcase film strip. Drag to move, click a frame to open it."
        />
        <div
          ref={labelRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 hidden whitespace-nowrap text-xs tracking-[0.2em] opacity-0 transition-opacity duration-300 md:block"
          style={{ color: INK }}
        >
          {hoverName}
        </div>
      </div>

      <DesignModal item={selected} items={images} onChange={setSelected} onClose={() => setSelected(null)} />
    </>
  );
}

export default DesignShowcase;