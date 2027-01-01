import React from "react";
import Navbar from "./Navbar";
import AnimatedName from "./AnimatedName";
import DesignShowcase from "./DesignShowcase";
import TiltImage from "./TiltImage";
import CursorSquares from "./CursorSquares";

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
            <div className="relative min-h-[80vh] md:min-h-screen">
                <Navbar />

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
                <div className="overflow pointer-events-none absolute left-1/2 top-70 z-20 w-60 -translate-x-1/2 -translate-y-1/2
                 rotate-[0deg] md:top-[55%] md:w-90">
                    <div className="pointer-events-auto">
                        <TiltImage
                            src={HERO_IMAGE}
                            backSrc="/id-back.png"
                            alt="Vyshnav ID card"
                        />
                    </div>
                </div>

                {/* Intro Text */}
                <div className="pointer-events-none absolute left-1/2 top-[82%] z-20 w-full -translate-x-1/2 text-center md:top-[86%]">
                    <p className="text-xs leading-[.9] font-semibold tracking-tight text-black/55 sm:text-xs">
                        Hey, my name is Vyshnav. I am a
                        <br />
                        Full Stack Developer Designer based in Kochi, India.
                    </p>
                </div>
            </div>

            {/* Film strip */}
            <div className="absolute z-15 inset-x-0 top-30 md:top-[20%]">
                <DesignShowcase />
            </div>
          
        </section>
    );
}

export default Hero;