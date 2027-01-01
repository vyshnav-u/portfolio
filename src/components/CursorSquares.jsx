import React, { useEffect, useRef } from "react";

function CursorSquares({
    cols = 42,
    rows = 24,
    cellSize = 32,
    color = "20, 6, 5",      // Matches #140605 on white bg
    lineWidth = 0.85,
    maxOpacity = 0.22,
    radius = 165,          // Influence radius in px
    lift = 30,             // 3D Z-elevation toward camera
    followPull = 0.05,     // How strongly the 3D grid drifts toward cursor
    perspective = 520,     // Camera FOV depth
    fadeStart = 55,        // % down the canvas where transparency fade starts
    fadeEnd = 100,         // % down the canvas where it reaches full transparency
}) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = 0;

        const pointer = { x: -9999, y: -9999, active: false };
        const drift = { x: 0, y: 0, vx: 0, vy: 0 };

        const resize = () => {
            const parent = canvas.parentElement;
            if (!parent) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = parent.clientWidth;
            height = parent.clientHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        window.addEventListener("resize", resize);

        const onMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
                pointer.active = false;
                return;
            }
            pointer.x = x;
            pointer.y = y;
            pointer.active = true;
        };

        const onLeave = () => {
            pointer.active = false;
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseleave", onLeave);

        // Vertex grid: (cols + 1) x (rows + 1)
        const vCols = cols + 1;
        const vRows = rows + 1;
        const total = vCols * vRows;
        const zState = new Float32Array(total);
        const vzState = new Float32Array(total);

        const projX = new Float32Array(total);
        const projY = new Float32Array(total);
        const projInf = new Float32Array(total);
        const projValid = new Uint8Array(total);

        const render = (time) => {
            ctx.clearRect(0, 0, width, height);

            // Smoothly pull the 3D space toward the cursor
            const targetDriftX = pointer.active ? (pointer.x - width * 0.5) * followPull : 0;
            const targetDriftY = pointer.active ? (pointer.y - height * 0.5) * followPull : 0;

            drift.vx = (drift.vx + (targetDriftX - drift.x) * 0.03) * 0.88;
            drift.vy = (drift.vy + (targetDriftY - drift.y) * 0.03) * 0.88;
            drift.x += drift.vx;
            drift.y += drift.vy;

            const gridW = cols * cellSize;
            const gridH = rows * cellSize;
            const originX = (width - gridW) * 0.5 + drift.x;
            const originY = (height - gridH) * 0.5 + drift.y;

            const tiltX = -drift.vy * 0.004;
            const tiltY = drift.x * 0.004;
            const cosX = Math.cos(tiltX);
            const sinX = Math.sin(tiltX);
            const cosY = Math.cos(tiltY);
            const sinY = Math.sin(tiltY);

            const t = time * 0.0022;
            const fov = perspective + 260;

            // 1. Update vertex heights & project to 2D
            for (let r = 0; r < vRows; r++) {
                for (let c = 0; c < vCols; c++) {
                    const idx = r * vCols + c;
                    const baseX = c * cellSize - gridW * 0.5;
                    const baseY = r * cellSize - gridH * 0.5;

                    const screenX = originX + c * cellSize;
                    const screenY = originY + r * cellSize;

                    let influence = 0;
                    if (pointer.active) {
                        const dx = screenX - pointer.x;
                        const dy = screenY - pointer.y;
                        const dist = Math.hypot(dx, dy);
                        if (dist < radius) {
                            const falloff = 1 - dist / radius;
                            const wave = 0.5 + 0.5 * Math.cos(dist * 0.06 - t * 2.4);
                            influence = falloff * falloff * (0.45 + 0.55 * wave);
                        }
                    }

                    const ambientWave = Math.sin(c * 0.35 + t) * Math.cos(r * 0.35 + t * 0.8) * 3;
                    const targetZ = influence * lift + ambientWave;
                    const force = (targetZ - zState[idx]) * 0.12;
                    vzState[idx] = (vzState[idx] + force) * 0.82;
                    zState[idx] += vzState[idx];

                    const z = zState[idx];

                    // Rotate (baseX, baseY, z) in 3D space
                    const x1 = baseX * cosY + z * sinY;
                    const z1 = -baseX * sinY + z * cosY;
                    const y2 = baseY * cosX - z1 * sinX;
                    const z2 = baseY * sinX + z1 * cosX;

                    const depth = fov + z2;
                    if (depth <= 10) {
                        projValid[idx] = 0;
                        continue;
                    }

                    const scale = fov / depth;
                    projX[idx] = width * 0.5 + drift.x + x1 * scale;
                    projY[idx] = height * 0.5 + drift.y + y2 * scale;
                    projInf[idx] = Math.min(1, influence + Math.max(0, z) / (lift * 2.2));
                    projValid[idx] = 1;
                }
            }

            ctx.lineWidth = lineWidth;
            ctx.lineCap = "round";

            // 2. Draw horizontal grid lines
            for (let r = 0; r < vRows; r++) {
                for (let c = 0; c < cols; c++) {
                    const a = r * vCols + c;
                    const b = a + 1;
                    if (!projValid[a] || !projValid[b]) continue;

                    const inf = (projInf[a] + projInf[b]) * 0.5;
                    const alpha = Math.min(maxOpacity, maxOpacity * (0.18 + inf * 0.82));

                    ctx.strokeStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(projX[a], projY[a]);
                    ctx.lineTo(projX[b], projY[b]);
                    ctx.stroke();
                }
            }

            // 3. Draw vertical grid lines
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < vCols; c++) {
                    const a = r * vCols + c;
                    const b = a + vCols;
                    if (!projValid[a] || !projValid[b]) continue;

                    const inf = (projInf[a] + projInf[b]) * 0.5;
                    const alpha = Math.min(maxOpacity, maxOpacity * (0.18 + inf * 0.82));

                    ctx.strokeStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(projX[a], projY[a]);
                    ctx.lineTo(projX[b], projY[b]);
                    ctx.stroke();
                }
            }

            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseleave", onLeave);
        };
    }, [cols, rows, cellSize, color, lineWidth, maxOpacity, radius, lift, followPull, perspective]);

    const bottomFadeMask = `linear-gradient(to bottom, #000 0%, #000 ${fadeStart}%, transparent ${fadeEnd}%)`;

    return (
        <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            style={{
                maskImage: bottomFadeMask,
                WebkitMaskImage: bottomFadeMask,
            }}
        />
    );
}

export default CursorSquares;