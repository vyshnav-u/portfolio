import React, { useEffect, useRef, useState } from "react";
import {
    FiBookOpen, FiBriefcase, FiLayers, FiHeart, FiSend, FiDownload, FiMail, FiMonitor,
    FiPenTool, FiZap, FiServer, FiAward, FiLock, FiRotateCw, FiArrowLeft, FiArrowRight,
    FiMoreVertical,
} from "react-icons/fi";
import {
    FaGithub, FaLinkedinIn, FaHtml5, FaCss3Alt, FaJs, FaReact, FaBootstrap, FaNodeJs,
    FaGitAlt, FaFigma,
} from "react-icons/fa";
import { SiTailwindcss, SiExpress, SiMongodb } from "react-icons/si";

const SECTIONS = [
    {
        id: "experience",
        tab: "Experience",
        path: "Project Overview · vyshnav.dev/experience",
        title: "MERN Stack Developer Intern.",
        subtitle: "Luminar Technolab · 2026 – Present",
        icon: FiBriefcase,
        about: "Building full-stack web applications with the MERN stack: responsive React interfaces, REST APIs with Express, and data modelling in MongoDB, using Git-based workflows day to day.",
        highlights: [
            { label: "Frontend", value: "React, Vite, Tailwind CSS" },
            { label: "Backend", value: "Node.js, Express REST APIs" },
            { label: "Database", value: "MongoDB schema & queries" },
        ],
        files: [
            { name: "client/src/App.jsx", note: "Routes, layout guards, motion shell" },
            { name: "server/routes/api.js", note: "REST controllers, validation, error middleware" },
            { name: "server/models/Record.js", note: "Mongoose schemas & indexes" },
        ],
        extraSections: [
            { heading: "Day-to-Day Responsibilities", body: "Translating UI/UX prototypes into modular React components, integrating REST endpoints with loading/error states, structuring Express controllers and middleware, and managing branches with Git." },
            { heading: "Engineering Focus", body: "Clean state boundaries, predictable API contracts, accessible keyboard/focus behavior, and fast perceived transitions without layout shifts." },
        ],
        tags: [
            { label: "React", icon: FaReact },
            { label: "Node.js", icon: FaNodeJs },
            { label: "Express", icon: SiExpress },
            { label: "MongoDB", icon: SiMongodb },
        ],
    },
    {
        id: "education",
        tab: "Education",
        path: "Project Overview · vyshnav.dev/education",
        title: "Bachelor of Computer Applications.",
        subtitle: "Mahatma Gandhi University · Presentation College of Applied Science",
        icon: FiBookOpen,
        about: "Studying computer applications with a focus on programming, databases and web technologies, and putting the theory to work in real projects alongside the internship.",
        highlights: [
            { label: "Degree", value: "BCA (Computer Applications)" },
            { label: "University", value: "Mahatma Gandhi University" },
            { label: "Focus", value: "Web Tech, SQL & Systems" },
        ],
        files: [
            { name: "curriculum/dbms-sql.md", note: "Normalization, joins, indexing, DDL/DML/DQL" },
            { name: "curriculum/web-systems.md", note: "HTTP lifecycle, DOM, client/server architecture" },
            { name: "curriculum/dsa-notes.md", note: "Trees, graphs, complexity trade-offs" },
        ],
        extraSections: [
            { heading: "Core Foundations", body: "Relational schemas, SQL querying, data structures, OOP fundamentals, and HTTP/REST architecture." },
            { heading: "Bridge to Production", body: "Pairing academic concepts with real-world build pipelines, component architecture, and responsive design systems." },
        ],
        tags: [
            { label: "BCA", icon: FiAward },
            { label: "Web technologies", icon: FiMonitor },
            { label: "Databases", icon: FiServer },
        ],
    },
    {
        id: "technologies",
        tab: "Technologies",
        path: "Project Overview · vyshnav.dev/stack",
        title: "Full-stack & UI toolkit.",
        subtitle: "HTML · CSS · JS · React · Node · Express · MongoDB",
        icon: FiLayers,
        about: "A full-stack toolkit: semantic markup and modern CSS on the front, component-driven React and Tailwind for UI, Node and Express for the API layer, and MongoDB for storage.",
        highlights: [
            { label: "UI Layer", value: "React, Tailwind, Bootstrap, Figma" },
            { label: "Server", value: "Node.js, Express, REST" },
            { label: "Workflow", value: "Git, GitHub, Vite" },
        ],
        files: [
            { name: "stack/frontend.config.ts", note: "React, Vite, Tailwind CSS, Bootstrap" },
            { name: "stack/backend.config.ts", note: "Node.js, Express, Multer, JSON APIs" },
            { name: "stack/design.tokens.css", note: "Typography scales, spacing, motion curves" },
        ],
        extraSections: [
            { heading: "Interface & Styling", body: "Responsive grids, editorial typography, custom motion primitives, and reusable Tailwind/React patterns." },
            { heading: "APIs & Persistence", body: "JSON validation, file upload flows, auth/session patterns, and indexed MongoDB collections." },
        ],
        tags: [
            { label: "HTML", icon: FaHtml5 },
            { label: "CSS", icon: FaCss3Alt },
            { label: "JavaScript", icon: FaJs },
            { label: "React", icon: FaReact },
            { label: "Tailwind", icon: SiTailwindcss },
            { label: "Bootstrap", icon: FaBootstrap },
            { label: "Node.js", icon: FaNodeJs },
            { label: "Express", icon: SiExpress },
            { label: "MongoDB", icon: SiMongodb },
            { label: "Git", icon: FaGitAlt },
            { label: "GitHub", icon: FaGithub },
            { label: "Figma", icon: FaFigma },
        ],
    },
    {
        id: "interests",
        tab: "Interests",
        path: "Project Overview · vyshnav.dev/interests",
        title: "Design meets motion & code.",
        subtitle: "Web Development · UI/UX · Creative Coding",
        icon: FiHeart,
        about: "I like the point where design and code meet: interfaces that feel considered, motion that explains what changed, and small experiments that turn an idea into something people can use.",
        highlights: [
            { label: "Craft", value: "Editorial typography & grids" },
            { label: "Motion", value: "Scroll & pointer interactions" },
            { label: "Direction", value: "Product & UI/UX systems" },
        ],
        files: [
            { name: "lab/cursor-grid.tsx", note: "Pointer-reactive lighting & trails" },
            { name: "lab/editorial-type.css", note: "Warped headlines & SVG masks" },
            { name: "lab/ui-case-studies.md", note: "Flows, hierarchy, micro-feedback" },
        ],
        extraSections: [
            { heading: "Visual Experiments", body: "Exploring canvas/WebGL interactions, subtle grain and lighting treatments, and kinetic type systems." },
            { heading: "Product Thinking", body: "Reducing friction in onboarding, booking, and dashboard workflows through clear hierarchy." },
        ],
        tags: [
            { label: "Web development", icon: FiMonitor },
            { label: "UI / UX design", icon: FaFigma },
            { label: "Creative coding", icon: FiZap },
            { label: "Interaction design", icon: FiPenTool },
        ],
    },
    {
        id: "connect",
        tab: "Connect",
        path: "Project Overview · vyshnav.dev/connect",
        title: "Open for roles & collaborations.",
        subtitle: "vyshnavuvinay@gmail.com",
        icon: FiSend,
        about: "Aspiring web developer looking for opportunities to learn, collaborate, and grow. Open to internships, projects, and connecting with fellow developers.",
        highlights: [
            { label: "Status", value: "Open to full-stack & UI/UX roles" },
            { label: "Resume", value: "vyshnavu fullstack.pdf" },
            { label: "Direct", value: "Email, GitHub & LinkedIn" },
        ],
        files: [
            { name: "public/vyshnavu fullstack.pdf", note: "Full-stack & UI/UX resume" },
            { name: "links/github.url", note: "github.com/vyshnav-u" },
            { name: "links/linkedin.url", note: "linkedin.com/in/vyshnavu-vinay-8b3118424" },
        ],
        extraSections: [
            { heading: "What I'm Looking For", body: "Teams that value design craft, code quality, and mentorship—across frontend, full-stack, or product UI roles." },
            { heading: "Quick Links", body: "Grab the CV below or reach out directly via email or LinkedIn with project details." },
        ],
        tags: [
            { label: "GitHub", href: "https://github.com/vyshnav-u", icon: FaGithub },
            { label: "LinkedIn", href: "https://www.linkedin.com/in/vyshnavu-vinay-8b3118424/", icon: FaLinkedinIn },
            { label: "Download CV", href: "/vyshnavu fullstack.pdf", download: true, icon: FiDownload },
            { label: "vyshnavuvinay@gmail.com", href: "mailto:vyshnavuvinay@gmail.com", icon: FiMail },
        ],
    },
];

const STICKY_TOP = 76; // height of your navbar
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

function About() {
    const trackRef = useRef(null);
    const stickyRef = useRef(null);
    const viewRef = useRef(null);
    const contentRef = useRef(null);
    const sectionRefs = useRef([]);
    const [activeTab, setActiveTab] = useState(0);
    const [open, setOpen] = useState(false); // bottom is open only while pinned

    // One page scroll moves the content inside the window. No nested scrollbar.
    useEffect(() => {
        const track = trackRef.current;
        const sticky = stickyRef.current;
        const view = viewRef.current;
        const content = contentRef.current;
        // No easing on touch screens (it feels laggy) or with reduced motion
        const instant = window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches;
        let raf = 0;
        let last = 0;
        let current = null;

        const frame = (now) => {
            const distance = Math.max(content.offsetHeight - view.clientHeight, 0);
            const raw = STICKY_TOP - track.getBoundingClientRect().top;
            const target = clamp(raw, 0, distance);
            setOpen(raw >= 0 && raw <= distance + 2);
            const dt = last ? Math.min(now - last, 50) : 16;
            last = now;

            if (current === null || instant) current = target;
            else current += (target - current) * (1 - Math.exp(-dt / 90)); // raise 90 for a softer glide

            const done = Math.abs(target - current) < 0.5;
            if (done) current = target;
            content.style.transform = `translate3d(0, ${-current}px, 0)`;

            const line = current + view.clientHeight * 0.4;
            let idx = 0;
            sectionRefs.current.forEach((el, i) => {
                if (el && el.offsetTop <= line) idx = i;
            });
            setActiveTab(idx);

            raf = done ? 0 : requestAnimationFrame(frame);
            if (done) last = 0;
        };

        const wake = () => {
            if (!raf) raf = requestAnimationFrame(frame);
        };

        const measure = () => {
            const lastSection = sectionRefs.current[SECTIONS.length - 1];
            lastSection.style.minHeight = `${view.clientHeight}px`;
            const distance = Math.max(content.offsetHeight - view.clientHeight, 0);
            // Use the sticky box height so the mobile URL bar doesn't cause jumps
            track.style.height = `${sticky.offsetHeight + distance}px`;
            wake();
        };

        const observer = new ResizeObserver(measure);
        observer.observe(view);
        observer.observe(content);
        measure();
        window.addEventListener("scroll", wake, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            observer.disconnect();
            window.removeEventListener("scroll", wake);
        };
    }, []);

    const scrollToOffset = (offset) => {
        const distance = contentRef.current.offsetHeight - viewRef.current.clientHeight;
        const start = window.scrollY + trackRef.current.getBoundingClientRect().top - STICKY_TOP;
        window.scrollTo({ top: start + clamp(offset, 0, distance), behavior: "smooth" });
    };

    const jumpToTab = (idx) => {
        const next = (idx + SECTIONS.length) % SECTIONS.length;
        scrollToOffset(sectionRefs.current[next].offsetTop);
    };

    // Keyboard users: bring a focused link into view
    const revealFocused = (e) => {
        const box = e.target.getBoundingClientRect();
        const view = viewRef.current.getBoundingClientRect();
        if (box.top >= view.top && box.bottom <= view.bottom) return;
        const top = box.top - contentRef.current.getBoundingClientRect().top;
        scrollToOffset(top - view.height / 2);
    };

    const navButton = "cursor-pointer rounded-full p-1.5 hover:bg-white/10 hover:text-white";

    return (
        <section
            id="about"
            ref={trackRef}
            style={{ fontFamily: "'Inter Tight', 'Plus Jakarta Sans', sans-serif" }}
            className="relative w-full bg-white text-stone-100"
        >
            <div
                ref={stickyRef}
                style={{ top: STICKY_TOP, height: `calc(100svh - ${STICKY_TOP}px)` }}
                className="sticky w-full px-2 md:px-7"
            >
                <div className="relative mx-auto h-full max-w-[1280px]">
                    <div
                        style={{ clipPath: open ? "inset(0 0 0 0 round 16px 16px 0 0)" : "inset(0 0 16px 0 round 16px)" }}
                        className="flex h-full flex-col bg-[#141518] transition-[clip-path] duration-300"
                    >
                        {/* Tab strip: on phones only the active tab shows its name */}
                        <div className="flex shrink-0 items-end gap-1 bg-[#1c1d21] px-2 pt-1.5 sm:gap-3 sm:px-4">
                            <div className="hidden gap-2 pb-2.5 pr-2 sm:flex">
                                <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
                                <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
                                <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
                            </div>
                            {SECTIONS.map((sec, idx) => {
                                const TabIcon = sec.icon;
                                const active = idx === activeTab;
                                return (
                                    <button
                                        key={sec.id}
                                        type="button"
                                        onClick={() => jumpToTab(idx)}
                                        aria-label={sec.tab}
                                        aria-current={active ? "true" : undefined}
                                        className={`flex h-10 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-t-lg px-2 text-[13px] transition-colors duration-300 sm:h-8 sm:px-3 md:max-w-[180px] md:flex-1 md:justify-start ${
                                            active
                                                ? "flex-[3] bg-[#2a2c31] text-white"
                                                : "flex-1 text-stone-400 hover:bg-white/5"
                                        }`}
                                    >
                                        <TabIcon className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
                                        <span className={`truncate md:inline ${active ? "inline" : "hidden"}`}>{sec.tab}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Address bar: hidden on phones */}
                        <div className="hidden shrink-0 items-center gap-1 border-b border-white/10 bg-[#2a2c31] px-3 py-1.5 text-stone-400 sm:flex">
                            <button type="button" aria-label="Previous tab" onClick={() => jumpToTab(activeTab - 1)} className={navButton}>
                                <FiArrowLeft className="h-4 w-4" />
                            </button>
                            <button type="button" aria-label="Next tab" onClick={() => jumpToTab(activeTab + 1)} className={navButton}>
                                <FiArrowRight className="h-4 w-4" />
                            </button>
                            <button type="button" aria-label="Back to first tab" onClick={() => jumpToTab(0)} className={navButton}>
                                <FiRotateCw className="h-3.5 w-3.5" />
                            </button>
                            <div className="mx-2 flex min-w-0 flex-1 items-center gap-2 rounded-full bg-[#141518] px-4 py-1.5 text-[13px]">
                                <FiLock className="h-3 w-3 shrink-0" />
                                <span className="truncate">{SECTIONS[activeTab].path}</span>
                            </div>
                            <FiMoreVertical className="h-4 w-4" />
                        </div>

                        {/* All sections, moved by the page scroll */}
                        <div ref={viewRef} onFocus={revealFocused} className="relative min-h-0 flex-1 overflow-clip">
                            <div ref={contentRef} className="absolute inset-x-0 top-0 will-change-transform">
                                {SECTIONS.map((sec, idx) => (
                                    <article
                                        key={sec.id}
                                        ref={(el) => {
                                            sectionRefs.current[idx] = el;
                                        }}
                                        className="mx-auto max-w-5xl px-5 pb-10 pt-6 md:px-10 md:pb-12 md:pt-8"
                                    >
                                        <span className="hidden rounded-md bg-white/10 px-3 py-1.5 text-[13px] sm:inline-block">
                                            <sup className="mr-1.5">{idx + 1}</sup>
                                            {sec.tab}
                                        </span>
                                        <h3 className="text-2xl tracking-tight sm:mt-4 md:text-4xl">{sec.title}</h3>
                                        <p className="mt-2 break-words text-[13px] text-stone-400 sm:text-sm">{sec.subtitle}</p>
                                        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-400 sm:mt-5 md:text-base">
                                            {sec.about}
                                        </p>

                                        <dl className="mt-6 flex flex-col divide-y divide-white/10 text-[13px] sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-x-4 sm:gap-y-2 sm:divide-y-0">
                                            {sec.highlights.map((row) => (
                                                <div key={row.label} className="flex justify-between gap-3 py-2 sm:justify-start sm:gap-1.5 sm:border-r sm:border-white/10 sm:py-0 sm:pr-4 sm:last:border-0">
                                                    <dt className="text-stone-400">{row.label}:</dt>
                                                    <dd className="min-w-0 break-words text-right sm:text-left">{row.value}</dd>
                                                </div>
                                            ))}
                                        </dl>

                                        <div className="mt-5 flex flex-wrap gap-2 sm:mt-6">
                                            {sec.tags.map(({ label, href, download, icon: TagIcon }) => {
                                                const Tag = href ? "a" : "span";
                                                return (
                                                    <Tag
                                                        key={label}
                                                        href={href}
                                                        download={download}
                                                        target={href?.startsWith("http") ? "_blank" : undefined}
                                                        rel={href ? "noopener noreferrer" : undefined}
                                                        className={`inline-flex max-w-full items-center gap-1.5 break-all rounded-md bg-white/10 px-3 text-xs ${
                                                            href ? "py-2.5 transition-colors hover:bg-white hover:text-stone-900 sm:py-1.5" : "py-1.5"
                                                        }`}
                                                    >
                                                        <TagIcon className="h-3.5 w-3.5 shrink-0" />
                                                        {label}
                                                    </Tag>
                                                );
                                            })}
                                        </div>

                                        <div className="mt-6 grid gap-5 sm:mt-8 sm:gap-6 sm:rounded-2xl sm:bg-white/5 sm:p-6 md:grid-cols-2">
                                            {sec.extraSections.map((block) => (
                                                <div key={block.heading}>
                                                    <h4 className="text-sm font-medium">{block.heading}</h4>
                                                    <p className="mt-2 text-sm leading-relaxed text-stone-400">{block.body}</p>
                                                </div>
                                            ))}
                                        </div>

                                        {/* File list is hidden on phones to keep things minimal */}
                                        <ul className="mt-6 hidden divide-y divide-white/10 sm:block">
                                            {sec.files.map((file) => (
                                                <li key={file.name} className="flex justify-between gap-4 py-2.5 text-[13px]">
                                                    <span>{file.name}</span>
                                                    <span className="text-right text-stone-400">{file.note}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div
                        aria-hidden="true"
                        style={{ bottom: open ? 0 : 16 }}
                        className={`pointer-events-none absolute inset-x-0 top-0 border border-white/15 transition-all duration-300 ${
                            open ? "rounded-t-2xl border-b-0" : "rounded-2xl"
                        }`}
                    />
                </div>
            </div>
        </section>
    );
}

export default About;