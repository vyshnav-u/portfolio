import React, { useState, useEffect, useRef } from "react";

const EMAIL = "vyshnavuvinay@gmail.com";
const RESUME = "/vyshnavu fullstack.pdf";

const PUNCHLINES = ["Open for roles · Say hi", "Let's talk", "Download my CV ↓"];

const LINKS = [
    ["Home", "#Home"],
    ["About", "#about"],
    ["Projects", "#work"],
    ["Contact", "#contact"],
];

const icon = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
};

// The chat answers. First match wins, so edit or add rows freely.
const BOT_RULES = [
    [/\b(why.*(hire|you)|strength\w*|special)\b/i,
        "I bring both sides: I can build with the MERN stack and I care about how it looks and feels. I'm also learning fast as an intern."],
    [/\b(what.*(doing|up to)|currently|right now|these days)\b/i,
        "Right now I'm interning at Luminar Technolab, studying BCA and polishing this portfolio."],
    [/\b(good (morning|afternoon|evening))\b/i,
        "Hello! Good to have you here. Ask me anything about my work."],
    [/\b(help|what can (you|i)|options)\b/i,
        "You can ask about my projects, skills, design work, studies, internship, CV or how to hire me."],
    [/\b(hire|hiring|job|role|intern(ship)?s?|freelance|available|opportunit(y|ies)|collab\w*)\b/i,
        `Yes, I'm open to full-stack and UI/UX roles, freelance work and collaborations. Mail me at ${EMAIL} and tell me about it.`],
    [/\b(project|projects|portfolio|built|build|made)\b/i,
        "I've built a BookStore page, E-Fit (a fitness training page), a Retro Cassette page, a Product page, a Flow landing page and a Movie page. Check the Projects section, or github.com/vyshnav-u."],
    [/\b(skills?|stack|tech\w*|tools?|react|node|express|mongo\w*|tailwind|javascript|mern)\b/i,
        "I work with the MERN stack: MongoDB, Express, React and Node. I also use HTML, CSS, JavaScript, Tailwind, Bootstrap, Git and Figma."],
    [/\b(design\w*|figma|ui|ux|animation)\b/i,
        "I love designing. I like taking a layout from Figma all the way to the small animations in code."],
    [/\b(stud(y|ying|ies)|college|university|education|degree|bca)\b/i,
        "I'm studying BCA at Presentation College of Applied Science, under Mahatma Gandhi University."],
    [/\b(experience|working|company|luminar)\b/i,
        "I'm a MERN Stack Developer Intern at Luminar Technolab (2026 to present)."],
    [/\b(cv|resume)\b/i,
        "Sure! Tap the download icon on the pill above to grab my CV."],
    [/\b(contact|e-?mail|mail|reach|linkedin|github|instagram)\b/i,
        `Email me at ${EMAIL}. My GitHub is github.com/vyshnav-u, and LinkedIn is in the Contact section.`],
    [/\b(who|about you|your name|yourself)\b/i,
        "I'm Vyshnav, also known as ysh. I'm a MERN developer intern who cares a lot about design."],
    [/\b(how are (you|u)|how's it going|what'?s up)\b/i,
        "Doing good, thanks for asking! What brings you here?"],
    [/\b(thanks?|thank you|bye|see (you|ya))\b/i,
        "Anytime! Thanks for dropping by."],
    [/\b(hi+|hey+|hello+|yo|hai)\b/i,
        "Hey! I'm ysh. Ask me about my projects, skills or whether I'm free to work."],
];

const botReply = (text) =>
    BOT_RULES.find(([pattern]) => pattern.test(text))?.[1] ??
    `Good one, I don't have an answer for that here. Mail me at ${EMAIL}.`;

const QUICK = ["About you?", "Your projects?", "Your skills?", "Where do you study?", "Can I hire you?"];

// Hidden on small screens, shown from sm: up
const Sparkle = () => (
    <span className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-white sm:flex sm:h-8 sm:w-8">
        <svg {...icon} className="h-3 w-3 sm:h-4 sm:w-4">
            <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z" />
        </svg>
    </span>
);

function Navbar() {
    const [copied, setCopied] = useState(false);
    const [lineIndex, setLineIndex] = useState(0);
    const [typedCount, setTypedCount] = useState(0);
    // "top": scrolls with the page, "pinned": stays on screen in About, "leaving": slides away
    const [navMode, setNavMode] = useState("top");
    const [pinnedIn, setPinnedIn] = useState(false); // drives the slide-in

    const [chatOpen, setChatOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([
        { from: "ysh", text: "Hey! Ask me anything about my work." },
    ]);
    const [typing, setTyping] = useState(false);
    const chatRef = useRef(null);
    const listRef = useRef(null);
    const replyTimer = useRef(0);
    const [isPhone, setIsPhone] = useState(() => window.matchMedia("(max-width: 639px)").matches);

    const activeLine = copied ? "Email copied!" : PUNCHLINES[lineIndex];
    const displayedLine = copied ? "Email copied!" : activeLine.slice(0, typedCount);

    useEffect(() => {
        const query = window.matchMedia("(max-width: 639px)");
        const update = () => setIsPhone(query.matches);
        update();
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update);
    }, []);

    // the panel hangs below the navbar, so close it when the navbar slides away
    useEffect(() => {
        if (navMode === "leaving") setChatOpen(false);
    }, [navMode]);

    // keep the newest message in view
    useEffect(() => {
        const list = listRef.current;
        if (list) list.scrollTop = list.scrollHeight;
    }, [messages, typing, chatOpen]);

    useEffect(() => () => clearTimeout(replyTimer.current), []);

    useEffect(() => {
        if (navMode !== "pinned") {
            setPinnedIn(false);
            return;
        }
        // wait one painted frame above the screen so the slide can run
        let raf = requestAnimationFrame(() => {
            raf = requestAnimationFrame(() => setPinnedIn(true));
        });
        return () => cancelAnimationFrame(raf);
    }, [navMode]);

    useEffect(() => {
        const handleScroll = () => {
            // Top navbar stays only while the About section is pinned
            const about = document.getElementById("about");
            if (!about) return;
            const { top, bottom } = about.getBoundingClientRect();
            const inAbout = top <= 1 && bottom >= window.innerHeight - 2;
            setNavMode((prev) => {
                if (inAbout) return "pinned";
                if (window.scrollY <= 76) return "top";
                return prev === "top" ? "top" : "leaving";
            });
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, []);

    // Type-in animation for rotating punchlines
    useEffect(() => {
        if (copied) return;
        const currentText = PUNCHLINES[lineIndex];

        if (typedCount < currentText.length) {
            const typeTimer = setTimeout(() => {
                setTypedCount((prev) => prev + 1);
            }, 45);
            return () => clearTimeout(typeTimer);
        }

        const holdTimer = setTimeout(() => {
            setTypedCount(0);
            setLineIndex((prev) => (prev + 1) % PUNCHLINES.length);
        }, 2000);

        return () => clearTimeout(holdTimer);
    }, [typedCount, lineIndex, copied]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (chatRef.current && !chatRef.current.contains(e.target)) setChatOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleCopy = (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(EMAIL);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const send = (text) => {
        const userText = text.trim();
        if (!userText || typing) return;

        setMessages((prev) => [...prev, { from: "user", text: userText }]);
        setMessage("");
        setTyping(true);

        replyTimer.current = setTimeout(() => {
            setMessages((prev) => [...prev, { from: "ysh", text: botReply(userText) }]);
            setTyping(false);
        }, 700);
    };

    const handleSend = (e) => {
        e.preventDefault();
        send(message);
    };

    const navClass = {
        top: "absolute translate-y-0",
        pinned: `fixed bg-white ${
            pinnedIn ? "translate-y-0 transition-transform duration-500 ease-out" : "-translate-y-full"
        }`,
        leaving: "fixed bg-white -translate-y-full transition-transform duration-500 ease-in pointer-events-none",
    }[navMode];

    // Inside the navbar on phones, centred under it on larger screens
    const chat = (
        <div
            ref={chatRef}
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            className="flex min-w-0 flex-1 justify-center sm:absolute sm:left-1/2 sm:top-20 sm:z-40 sm:w-max sm:-translate-x-1/2 sm:flex-col sm:items-center"
        >
            <div
                onClick={() => setChatOpen((prev) => !prev)}
                className="flex min-w-0 max-w-full cursor-pointer items-center gap-1.5 rounded-full py-0.5 text-zinc-100 sm:border sm:border-zinc-700 sm:bg-zinc-950 sm:shadow-lg transition-transform active:scale-95 sm:gap-2.5 sm:py-1.5 sm:pl-1.5 sm:pr-4"
            >
                <Sparkle />
                <div className="flex min-w-0 flex-1 justify-center overflow-hidden sm:min-w-[190px]">
                    <span className="truncate text-[11px] font-medium sm:text-xs">
                        {displayedLine}
                        {!copied && (
                            <span className="ml-0.5 inline-block animate-pulse text-zinc-400">|</span>
                        )}
                    </span>
                </div>
                <a
                    href={RESUME}
                    download
                    onClick={(e) => e.stopPropagation()}
                    title="Download CV"
                    aria-label="Download CV"
                    className="p-1 text-zinc-400 hover:text-white"
                >
                    <svg {...icon} width="14" height="14">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                    </svg>
                </a>
                <button
                    type="button"
                    onClick={handleCopy}
                    title="Copy email"
                    aria-label="Copy email"
                    className="cursor-pointer p-1 text-zinc-400 hover:text-white"
                >
                    <svg {...icon} width="14" height="14">
                        {copied ? (
                            <path d="M20 6L9 17l-5-5" />
                        ) : (
                            <>
                                <rect width="14" height="14" x="8" y="8" rx="2" />
                                <path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" />
                            </>
                        )}
                    </svg>
                </button>
            </div>

            <div
                className={`absolute left-3 right-3 top-[68px] sm:top-full origin-top overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl transition-all duration-300 sm:left-auto sm:right-auto sm:mt-3 sm:w-80 ${
                    chatOpen ? "visible opacity-100 scale-100" : "invisible opacity-0 scale-95 -translate-y-2"
                }`}
            >
                <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2 sm:px-4 sm:py-2.5">
                    <p className="text-[11px] font-bold text-white sm:text-xs">ysh.</p>
                    <button
                        type="button"
                        onClick={() => setChatOpen(false)}
                        aria-label="Close chat"
                        className="cursor-pointer text-[11px] text-zinc-400 hover:text-white sm:text-xs"
                    >
                        ✕
                    </button>
                </div>

                <div ref={listRef} className="max-h-36 space-y-2 overflow-y-auto p-2.5 text-[11px] [scrollbar-width:none] sm:max-h-52 sm:p-3 sm:text-xs">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                            <div
                                className={`max-w-[85%] break-words rounded-2xl px-3 py-1.5 leading-relaxed ${
                                    msg.from === "user" ? "bg-white text-zinc-900" : "bg-zinc-800 text-zinc-100"
                                }`}
                            >
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {typing && <p className="animate-pulse text-zinc-400">ysh is typing…</p>}
                </div>

                {/* Quick questions: swipe sideways on phones, wrap on larger screens */}
                <div className="flex gap-1.5 overflow-x-auto px-2.5 pb-2 [scrollbar-width:none] sm:flex-wrap sm:px-3">
                    {QUICK.map((q) => (
                        <button
                            key={q}
                            type="button"
                            onClick={() => send(q)}
                            className="shrink-0 cursor-pointer rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white hover:text-zinc-900"
                        >
                            {q}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSend} className="flex gap-2 border-t border-zinc-800 p-2">
                    {/* Same small size as the messages. iOS may zoom in on focus below 16px */}
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Say hi..."
                        className="min-w-0 flex-1 rounded-full bg-zinc-800 px-3 py-1.5 text-[11px] text-zinc-100 outline-none focus:ring-1 focus:ring-zinc-500 sm:py-1.5 sm:text-xs"
                    />
                    <button
                        type="submit"
                        className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-zinc-900 hover:bg-zinc-200 sm:text-xs"
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    );

    return (
        <>
            <nav
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                className={`${navClass} top-0 left-0 z-[9999] flex h-[76px] w-full items-center justify-between gap-2 px-3 sm:px-5 md:px-8`}
            >
                <div className="flex w-full min-w-0 items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950 p-1 shadow-lg sm:contents">
                    <div className="flex shrink-0 items-center gap-6 md:gap-8">
                        <a
                            href="#"
                            className="flex items-center rounded-full bg-zinc-950 px-3 py-2 text-xs font-bold sm:rounded-xl sm:px-3.5 tracking-tight text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-95"
                        >
                            ysh.
                        </a>
                        <div className="hidden lg:flex items-center gap-5 text-xs font-medium text-stone-700">
                            {LINKS.map(([label, href]) => (
                                <a key={label} href={href} className="transition-colors hover:text-stone-950">
                                    {label}
                                </a>
                            ))}
                        </div>
                    </div>

                    {isPhone && chat}

                    <div className="flex shrink-0 items-center gap-4 md:gap-5">
                        <div className="hidden sm:flex items-center gap-2 text-stone-800 text-xs font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span>Open to new roles</span>
                        </div>
                        <a
                            href="#contact"
                            aria-label="Contact Me"
                            className="flex items-center gap-1.5 bg-white/10 sm:bg-zinc-950 text-white text-xs font-semibold p-2 sm:px-3.5 sm:py-2 rounded-full sm:rounded-xl shadow-sm hover:bg-zinc-800 active:scale-95 transition-all"
                        >
                            <span className="hidden sm:inline">Contact Me</span>
                            <svg {...icon} className="h-4 w-4 sm:h-3 sm:w-3">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" x2="21" y1="14" y2="3" />
                            </svg>
                        </a>
                    </div>
                </div>
            </nav>

            {!isPhone && chat}
        </>
    );
}

export default Navbar;