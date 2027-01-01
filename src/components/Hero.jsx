import React, { useEffect, useRef, useState } from "react";
import Navbar from "./Navbar";
import AnimatedName from "./AnimatedName";
import DesignShowcase from "./DesignShowcase";
import TiltImage from "./TiltImage";
import CursorSquares from "./CursorSquares";

import { FaReact, FaNodeJs, FaHtml5 } from "react-icons/fa";
import { SiTailwindcss, SiPostgresql, SiJavascript } from "react-icons/si";

const HERO_IMAGE = "/hero-cute.png";

const CODE_LINES = [
    "const dev = 'Vyshnav';",
    "const stack = ['React', 'Node', 'SQL'];",
    "import { UI } from '@/design';",
    "await build.portfolio({ mode: 'clean' });",
    "// location: Kochi, India",
    "export default function create() {",
    "  return { craft: 100, bugs: 0 };",
    "}",
    "git commit -m 'ship hero polish'",
    "status: 200 OK · live",
];

const INTRO_LINE_1 = "Hey, my name is Vyshnav. I am a";
const INTRO_LINE_2 = "Full Stack Developer Designer based in Kochi, India.";

const TOP_ICONS = [
    {
        name: "React",
        icon: FaReact,
        bg: "bg-[#20232a]",
        color: "text-[#61dafb]",
        offset: "translate-y-4",
    },
    {
        name: "Tailwind",
        icon: SiTailwindcss,
        bg: "bg-[#0ea5e9]",
        color: "text-white",
        offset: "-translate-y-2",
    },
    {
        name: "HTML5",
        icon: FaHtml5,
        bg: "bg-[#e34f26]",
        color: "text-white",
        offset: "translate-y-6",
    },
];

const BOTTOM_ICONS = [
    {
        name: "Node.js",
        icon: FaNodeJs,
        bg: "bg-[#1a1a1a]",
        color: "text-[#68a063]",
        offset: "translate-y-2",
    },
    {
        name: "SQL",
        icon: SiPostgresql,
        bg: "bg-[#336791]",
        color: "text-white",
        offset: "-translate-y-3",
    },
    {
        name: "JavaScript",
        icon: SiJavascript,
        bg: "bg-[#f7df1e]",
        color: "text-[#140605]",
        offset: "translate-y-5",
    },
];

function TypedIntroText() {
    const [typedCount, setTypedCount] = useState(0);
    const fullText = `${INTRO_LINE_1}\n${INTRO_LINE_2}`;

    useEffect(() => {
        if (typedCount >= fullText.length) return;
        const timer = setTimeout(() => {
            setTypedCount((prev) => prev + 1);
        }, 28);
        return () => clearTimeout(timer);
    }, [typedCount, fullText.length]);

    const visibleText = fullText.slice(0, typedCount);
    const [line1 = "", line2 = ""] = visibleText.split("\n");
    const isDone = typedCount >= fullText.length;

    return (
        <p className="text-xs leading-[1.2] font-semibold tracking-tight text-black/55 sm:text-xs">
            <span>{line1}</span>
            {!isDone && visibleText.indexOf("\n") === -1 && (
                <span className="ml-0.5 inline-block animate-pulse text-black/55">|</span>
            )}
            <br />
            <span>{line2}</span>
            {!isDone && visibleText.indexOf("\n") !== -1 && (
                <span className="ml-0.5 inline-block animate-pulse text-black/55">|</span>
            )}
        </p>
    );
}

function TechIconBadge({ item }) {
    const Icon = item.icon;
    const dragRef = useRef({
        dragging: false,
        startX: 0,
        startY: 0,
        baseX: 0,
        baseY: 0,
    });
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);

    const handlePointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
            dragging: true,
            startX: e.clientX,
            startY: e.clientY,
            baseX: pos.x,
            baseY: pos.y,
        };
        setIsDragging(true);
    };

    const handlePointerMove = (e) => {
        if (!dragRef.current.dragging) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        setPos({
            x: dragRef.current.baseX + dx,
            y: dragRef.current.baseY + dy,
        });
    };

    const handlePointerUp = (e) => {
        if (!dragRef.current.dragging) return;
        dragRef.current.dragging = false;
        setIsDragging(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    return (
        <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
                transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
            }}
            className={`pointer-events-auto flex cursor-grab touch-none select-none flex-col items-center gap-1 active:cursor-grabbing ${item.offset}`}
        >
            <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-transform duration-150 ${
                    isDragging ? "scale-110" : "hover:-translate-y-0.5"
                } ${item.bg} ${item.color}`}
            >
                <Icon className="h-5 w-5" />
            </div>
            <span className="text-xs leading-[1.2] font-semibold tracking-tight text-black/55">
                {item.name}
            </span>
        </div>
    );
}

function Hero() {
    return (
        <section className="relative overflow-hidden text-[#140605]">
            {/* Cursor moving squares effect */}
            <CursorSquares
                cols={46}
                rows={26}
                cellSize={150}
                color="20, 6, 5"
                lineWidth={0.85}
                maxOpacity={0.9}
                radius={170}
                lift={30}
                followPull={0.05}
                perspective={520}
            />

            {/* Hero content */}
            <div className="relative min-h-[85vh] md:min-h-screen">
                <Navbar />

                {/* Top Floating Tech Icons (Small screens only, draggable) */}
                <div className="pointer-events-none absolute inset-x-0 top-[18%] z-20 flex items-start justify-around px-6 md:hidden">
                    {TOP_ICONS.map((item) => (
                        <TechIconBadge key={item.name} item={item} />
                    ))}
                </div>

                {/* Minimal Running Code (Left Corner) */}
                <div
                    className="pointer-events-none absolute bottom-6 left-5 z-20 hidden h-28 w-64 overflow-hidden md:block"
                    style={{
                        maskImage:
                            "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
                        WebkitMaskImage:
                            "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
                    }}
                >
                    <div className="animate-code-scroll font-mono text-[10px] leading-relaxed tracking-tight text-black/45">
                        {[...CODE_LINES, ...CODE_LINES].map((line, i) => (
                            <div key={i} className="whitespace-nowrap">
                                <span className="mr-2 text-black/25">
                                    {String((i % CODE_LINES.length) + 1).padStart(2, "0")}
                                </span>
                                {line}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Image */}
                <div className="pointer-events-none absolute left-1/2 top-[50%] z-20 w-60 -translate-x-1/2 -translate-y-1/2 rotate-[0deg] md:top-[53%] md:w-80">
                    <div className="pointer-events-auto">
                        <TiltImage
                            src={HERO_IMAGE}
                            backSrc="/id-back.png"
                            alt="Vyshnav ID card"
                        />
                    </div>
                </div>

                {/* Intro Text */}
                <div className="pointer-events-none absolute left-1/2 top-[70%] z-20 w-full -translate-x-1/2 px-6 text-center md:top-[84%]">
                    <TypedIntroText />
                </div>

                {/* Bottom Floating Tech Icons (Small screens only, draggable) */}
                <div className="pointer-events-none absolute inset-x-0 bottom-[3%] z-20 flex items-start justify-around px-6 md:hidden">
                    {BOTTOM_ICONS.map((item) => (
                        <TechIconBadge key={item.name} item={item} />
                    ))}
                </div>
            </div>

            {/* Film strip (visible on all screens, full opacity, behind z-20 content) */}
            <div className="pointer-events-none absolute inset-x-0 top-[25%] z-10 md:top-[22%]">
                <DesignShowcase />
            </div>
        </section>
    );
}

export default Hero;