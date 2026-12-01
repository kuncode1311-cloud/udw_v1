import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import confetti from "canvas-confetti";
import {
    Award,
    BookOpen,
    Check,
    Code2,
    Copy,
    Cpu,
    GraduationCap,
    Hash,
    IdCard,
    Moon,
    Sparkles,
    Sun,
    UserCheck,
    Zap,
} from "lucide-react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";

const MotionDiv = motion.div;
const MotionSpan = motion.span;
const MotionButton = motion.button;

const STUDENT_INFO = {
    fullName: "Lê Minh Trí",
    mssv: "501240045",
    stt: "32",
    major: "Công nghệ thông tin",
    className: "CD24CT2",
};

const SPARKLE_COLORS = [
    "#22d3ee",
    "#a855f7",
    "#f43f5e",
    "#fbbf24",
    "#10b981",
    "#ec4899",
    "#38bdf8",
];
const SWARM_DATA = ["01", "10", "</>", "{ }", "const", "=>", "UI", "API"];

const FLOATING_STARS = [
  { top: '-10px', left: '0px', color: '#22d3ee', size: 19, dur: '1.9s', delay: '0s' },
  { top: '-6px', right: '0px', color: '#fbbf24', size: 21, dur: '2.3s', delay: '0.4s' },
  { bottom: '-4px', left: '6px', color: '#f43f5e', size: 17, dur: '2.1s', delay: '0.8s' },
  { top: '-16px', left: '49%', color: '#a855f7', size: 17, dur: '1.7s', delay: '0.2s' },
  { bottom: '-4px', right: '6px', color: '#10b981', size: 18, dur: '2.5s', delay: '0.6s' },
]

const TECH_STACK = [
    "React 19",
    "Vite 8 HMR",
    "Motion 3D",
    "JavaScript ES6+",
    "RGB LED CSS",
    "UI/UX Animation",
];

const MARQUEE_ITEMS = [
    "LÊ MINH TRÍ",
    "501240045",
    "CÔNG NGHỆ THÔNG TIN",
    "CD24CT2",
    "REACT 19",
    "SÁNG TẠO MỖI NGÀY",
];

const SKILLS = [
    { label: "Frontend React & Modern UI", level: "92%" },
    { label: "CSS Animation, Neon LED & Motion", level: "95%" },
    { label: "Tư duy Lập trình & Giải quyết vấn đề (CNTT)", level: "89%" },
];

function CursorSparkleCanvas({ enabled }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!enabled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const ctx = canvas.getContext("2d");
        let animationId;
        let viewportWidth = 0;
        let viewportHeight = 0;
        let pixelRatio = 1;
        const particles = [];
        const agents = [];
        const agentNames = ["Atlas", "Nova", "Pixel", "Orbit", "Echo", "Flux", "Kite", "Mira", "Byte", "Iris", "Zen", "Dash"];
        const terminalLines = [
            "BUILDING A BETTER WEB, ONE COMPONENT AT A TIME",
            "const ideas = creativity.map(makeItReal)",
            "12 AGENTS ONLINE  //  SHARING KNOWLEDGE",
            "REACT + MOTION  //  INTERFACE READY",
        ];

        const resize = () => {
            viewportWidth = window.innerWidth;
            viewportHeight = window.innerHeight;
            pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(viewportWidth * pixelRatio);
            canvas.height = Math.round(viewportHeight * pixelRatio);
            ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize);

        const spawnCursorTrail = (x, y) => {
            const count = 4;
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 0.7 + Math.random() * 1.4;
                particles.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    size: 9 + Math.random() * 5,
                    color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
                    label: Math.random() < 0.24 ? SWARM_DATA[Math.floor(Math.random() * SWARM_DATA.length)] : "",
                    typeStart: Date.now(),
                    life: 1,
                    decay: 0.025 + Math.random() * 0.006,
                    rotation: Math.random() * Math.PI,
                    rotSpeed: (Math.random() - 0.5) * 0.1,
                });
            }
            if (particles.length > 190) particles.splice(0, particles.length - 190);
        };

        let lastScrollAt = 0;
        let previousScrollY = window.scrollY;
        let scrollDirection = 1;
        let lastPointerX = -100;
        let lastPointerY = -100;
        let buildOrder = 0;
        const onMouseMove = (e) => {
            document.documentElement.style.setProperty(
                "--mouse-x",
                `${e.clientX}px`,
            );
            document.documentElement.style.setProperty(
                "--mouse-y",
                `${e.clientY}px`,
            );
            if (Math.hypot(e.clientX - lastPointerX, e.clientY - lastPointerY) >= 7) {
                spawnCursorTrail(e.clientX, e.clientY);
                lastPointerX = e.clientX;
                lastPointerY = e.clientY;
            }
        };

        const onScroll = () => {
            const now = Date.now();
            const currentScrollY = window.scrollY;
            if (currentScrollY !== previousScrollY) {
                scrollDirection = currentScrollY > previousScrollY ? 1 : -1;
                previousScrollY = currentScrollY;
            }
            if (now - lastScrollAt < 240) return;
            lastScrollAt = now;

            const targets = [...document.querySelectorAll("h1, h2, p, .info-row, .tech-tag")]
                .map((element) => {
                    const rect = element.getBoundingClientRect();
                    const maxText = viewportWidth < 600 ? 18 : 34;
                    return { rect, text: element.innerText?.trim().replace(/\s+/g, " ").slice(0, maxText) };
                })
                .filter(({ rect, text }) => text && rect.bottom > 72 && rect.top < viewportHeight - 82)
                .slice(0, viewportWidth < 600 ? 6 : 10);

            targets.forEach(({ rect, text }, index) => {
                const layers = scrollDirection > 0
                    ? (viewportWidth < 600 ? 2 : 3)
                    : 1;
                for (let layer = 0; layer < layers; layer++) {
                    const color = SPARKLE_COLORS[(index + layer) % SPARKLE_COLORS.length];
                    agents.push({
                        x: Math.random() * viewportWidth,
                        y: scrollDirection > 0 ? viewportHeight - 8 : 8,
                        tx: rect.left + Math.min(rect.width * (0.2 + Math.random() * 0.6), viewportWidth - 24),
                        ty: Math.min(viewportHeight - 90, Math.max(30, rect.top + rect.height * 0.5 + (layer - 1) * 8)),
                        color,
                        name: agentNames[(index + layer + Math.floor(now / 240)) % agentNames.length],
                        text: scrollDirection > 0 ? text : "",
                        speed: 1.25 + Math.random() * 0.65,
                        phase: Math.random() * Math.PI * 2,
                        life: 1,
                        rendered: false,
                    });
                }
            });
            if (agents.length > 54) agents.splice(0, agents.length - 54);
            previousScrollY = window.scrollY;
        };

        const textObserver = "IntersectionObserver" in window
            ? new IntersectionObserver((entries) => {
                entries.forEach(({ isIntersecting, target }) => {
                    if (!isIntersecting && scrollDirection >= 0) return;
                    if (scrollDirection < 0) {
                        target.classList.remove("swarm-build-in");
                        target.classList.add("swarm-fade-away");
                        window.setTimeout(() => target.classList.remove("swarm-fade-away"), 900);
                        return;
                    }
                    target.classList.remove("swarm-fade-away", "swarm-build-in");
                    target.style.setProperty("--build-delay", `${Math.min((buildOrder++ % 7) * 55, 330)}ms`);
                    void target.offsetWidth;
                    target.classList.add("swarm-build-in");
                    window.setTimeout(() => target.classList.remove("swarm-build-in"), 1500);
                });
            }, { threshold: 0.16 })
            : null;

        if (textObserver) {
            document.querySelectorAll("h1, h2, p, .info-row, .tech-tag, .skill-item, #spacer")
                .forEach((element) => textObserver.observe(element));
        }

        const initialBuild = window.setTimeout(onScroll, 450);
        const buildWaves = window.setInterval(() => {
            if (agents.length < 8) {
                lastScrollAt = 0;
                scrollDirection = 1;
                previousScrollY = window.scrollY;
                onScroll();
            }
        }, 2800);

        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("scroll", onScroll, { passive: true });

        const drawCursor = (cx, cy, size, rot) => {
            ctx.translate(cx, cy);
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.moveTo(-size * 0.25, -size * 0.55);
            ctx.lineTo(size * 0.5, size * 0.38);
            ctx.lineTo(size * 0.06, size * 0.34);
            ctx.lineTo(-size * 0.12, size * 0.66);
            ctx.closePath();
            ctx.fill();
        };

        const render = () => {
            ctx.clearRect(0, 0, viewportWidth, viewportHeight);

            agents.forEach((agent) => {
                const dx = agent.tx - agent.x;
                const dy = agent.ty - agent.y;
                agent.phase += 0.08;
                agent.x += dx * 0.075 * agent.speed;
                agent.y += dy * 0.075 * agent.speed + Math.sin(agent.phase) * 0.3;
                if (Math.hypot(dx, dy) < 16 && !agent.rendered) {
                    agent.rendered = true;
                    if (particles.length < 150) particles.push({ x: agent.tx, y: agent.ty, vx: 0, vy: -0.2, size: 8, color: agent.color, label: agent.text, typeStart: Date.now(), life: 1, decay: 0.009, rotation: 0, rotSpeed: 0 });
                }
                agent.life = agent.rendered ? agent.life - 0.018 : agent.life;

                ctx.save();
                ctx.globalAlpha = agent.life;
                ctx.fillStyle = agent.color;
                ctx.shadowBlur = 12;
                ctx.shadowColor = agent.color;
                drawCursor(agent.x, agent.y, viewportWidth < 600 ? 16 : 20, Math.atan2(dy, dx) + Math.PI / 2);
                ctx.font = "600 11px 'JetBrains Mono', monospace";
                ctx.fillText(agent.name, agent.x + 10, agent.y + 14);
                ctx.restore();
            });
            for (let i = agents.length - 1; i >= 0; i--) if (agents[i].life <= 0) agents.splice(i, 1);

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.008;
                p.rotation += p.rotSpeed;
                p.life -= p.decay;

                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 12;
                ctx.shadowColor = p.color;
                drawCursor(p.x, p.y, p.size, p.rotation);
                if (p.label) {
                    ctx.font = `600 ${Math.max(11, p.size * 1.5)}px 'JetBrains Mono', monospace`;
                    ctx.textAlign = "left";
                    ctx.textBaseline = "middle";
                    const typed = Math.min(p.label.length, Math.floor((Date.now() - p.typeStart) / 46));
                    ctx.fillText(p.label.slice(0, typed), p.x + p.size * 0.65, p.y - p.size * 0.55);
                    if (typed < p.label.length && Math.floor(Date.now() / 260) % 2 === 0) {
                        const prefix = p.label.slice(0, typed);
                        ctx.fillRect(p.x + p.size * 0.65 + ctx.measureText(prefix).width + 2, p.y - 5, 5, 11);
                    }
                }
                ctx.restore();
            }

            const consoleWidth = Math.min(520, viewportWidth - 32);
            const consoleX = 16;
            const consoleY = viewportHeight - 62;
            const line = terminalLines[Math.floor(Date.now() / 5200) % terminalLines.length];
            const visibleChars = Math.floor((Date.now() % 5200) / 55);
            ctx.save();
            ctx.globalAlpha = agents.length ? 0.9 : 0;
            ctx.fillStyle = "rgba(3, 9, 18, 0.88)";
            ctx.strokeStyle = "rgba(34, 211, 238, 0.48)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(consoleX, consoleY, consoleWidth, 44, 8);
            if (agents.length) { ctx.fill(); ctx.stroke(); }
            ctx.font = "600 11px 'JetBrains Mono', monospace";
            ctx.fillStyle = "#22d3ee";
            const maxChars = Math.max(12, Math.floor((consoleWidth - 50) / 7));
            ctx.fillText(`> ${line.slice(0, Math.min(visibleChars, maxChars))}`, consoleX + 12, consoleY + 27);
            ctx.fillStyle = "#a3e635";
            ctx.fillRect(Math.min(consoleX + 20 + visibleChars * 7, consoleX + consoleWidth - 16), consoleY + 15, 6, 16);
            ctx.restore();
            animationId = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("scroll", onScroll);
            window.clearTimeout(initialBuild);
            window.clearInterval(buildWaves);
            textObserver?.disconnect();
        };
    }, [enabled]);

    if (!enabled) return null;
    return (
        <canvas ref={canvasRef} className="sparkle-canvas" aria-hidden="true" />
    );
}

function SpotlightPanel({ id, children }) {
    const panelRef = useRef(null);

    const handleMouseMove = (e) => {
        const el = panelRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--card-x", `${e.clientX - rect.left}px`);
        el.style.setProperty("--card-y", `${e.clientY - rect.top}px`);
    };

    return (
        <div
            id={id}
            ref={panelRef}
            className="spotlight-panel"
            onMouseMove={handleMouseMove}
        >
            {children}
        </div>
    );
}

function App() {
    const [count, setCount] = useState(32);
    const [theme, setTheme] = useState("dark");
    const sparklesOn = true;
    const [copiedField, setCopiedField] = useState("");

    // 3D Tilt Motion values for Isometric React + Vite Hero
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const smoothX = useSpring(mouseX, { stiffness: 220, damping: 20 });
    const smoothY = useSpring(mouseY, { stiffness: 220, damping: 20 });
    const rotateX = useTransform(smoothY, [-0.5, 0.5], [18, -18]);
    const rotateY = useTransform(smoothX, [-0.5, 0.5], [-22, 22]);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--led-speed",
            "1.15s",
        );
    }, []);

    const handleHeroMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        mouseX.set(nx);
        mouseY.set(ny);
    };

    const handleHeroLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    const triggerFireworks = (e) => {
        setCount((c) => c + 1);
        const x = e ? e.clientX / window.innerWidth : 0.5;
        const y = e ? e.clientY / window.innerHeight : 0.5;
        confetti({
            particleCount: 48,
            spread: 72,
            origin: { x, y },
            colors: SPARKLE_COLORS,
        });
    };

    const copyText = (label, text) => {
        navigator.clipboard?.writeText(text);
        setCopiedField(label);
        confetti({
            particleCount: 28,
            spread: 55,
            origin: { y: 0.55 },
            colors: SPARKLE_COLORS,
        });
        setTimeout(() => setCopiedField(""), 1800);
    };

    const fullSummary = `Họ tên: ${STUDENT_INFO.fullName} | MSSV: ${STUDENT_INFO.mssv} | STT: ${STUDENT_INFO.stt} | Lớp: ${STUDENT_INFO.className} | Ngành: ${STUDENT_INFO.major}`;

    return (
        <>
            <div className="ambient-spotlight" aria-hidden="true" />
            <CursorSparkleCanvas enabled={sparklesOn} />

            {/* Top Interactive Status & Effect Bar */}
            <header className="top-bar">
                <div className="brand-chip">
                    <span className="live-dot" />
                    <img
                        src={reactLogo}
                        className="brand-react-logo"
                        alt="React"
                    />
                    <span>TRIKUN <span className="brand-subtitle">/ DIGITAL PORTFOLIO</span></span>
                </div>

                <div className="top-controls">
                    <button
                        type="button"
                        className="ctrl-btn"
                        onClick={() =>
                            setTheme((t) => (t === "dark" ? "light" : "dark"))
                        }
                    >
                        {theme === "dark" ? (
                            <Sun size={14} />
                        ) : (
                            <Moon size={14} />
                        )}
                        {theme === "dark"
                            ? "Giao diện Sáng"
                            : "Giao diện Cyber"}
                    </button>
                </div>
            </header>

            <div className="marquee" aria-label="Thông tin sinh viên và công nghệ">
                <div className="marquee-track">
                    {[0, 1].map((copy) => (
                        <div className="marquee-group" key={copy} aria-hidden={copy === 1}>
                            {MARQUEE_ITEMS.map((item) => (
                                <span className="marquee-item" key={`${copy}-${item}`}>
                                    <span className="marquee-star">✳</span>{item}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Center Hero (Preserving Vite Default #center Structure) */}
            <section id="center">
                <MotionDiv
                    className="hero-perspective"
                    onMouseMove={handleHeroMove}
                    onMouseLeave={handleHeroLeave}
                    onClick={triggerFireworks}
                    animate={{ y: [0, -8, 0] }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    title="Rê chuột nghiêng 3D • Nhấn để bắn pháo hoa!"
                >
                    <MotionDiv
                        className="hero"
                        style={{ rotateX, rotateY }}
                        whileHover={{ scale: 1.07 }}
                    >
                        <div className="hero-led-aura" />
                        <div className="hero-orbit-ring" />
                        <img
                            src={heroImg}
                            className="base"
                            width="170"
                            height="179"
                            alt=""
                        />
                        <img
                            src={reactLogo}
                            className="framework"
                            alt="React logo"
                        />
                        <img src={viteLogo} className="vite" alt="Vite logo" />
                    </MotionDiv>
                </MotionDiv>

                <MotionDiv
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55 }}
                >
                    <div className="led-pill">
                        <Sparkles size={14} color="#fbbf24" />
                        <span>
                            Ngành {STUDENT_INFO.major} • Lớp{" "}
                            {STUDENT_INFO.className} • STT #{STUDENT_INFO.stt}
                        </span>
                    </div>

                    <div className="sparkle-title-wrap">
                        {FLOATING_STARS.map((star, idx) => (
                            <span
                                key={idx}
                                className="twinkle-star"
                                style={{
                                    top: star.top,
                                    bottom: star.bottom,
                                    left: star.left,
                                    right: star.right,
                                    color: star.color,
                                    "--dur": star.dur,
                                    "--delay": star.delay,
                                }}
                                aria-hidden="true"
                            >
                                <svg
                                    width={star.size}
                                    height={star.size}
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
                                </svg>
                            </span>
                        ))}

                        <h1
                            className="rainbow-sparkle-name"
                            onClick={triggerFireworks}
                            title="Rê chuột lên từng chữ cái!"
                        >
                            {Array.from(STUDENT_INFO.fullName).map(
                                (char, index) =>
                                    char === " " ? (
                                        <span
                                            key={index}
                                            className="char-space"
                                        >
                                            &nbsp;
                                        </span>
                                    ) : (
                                        <MotionSpan
                                            key={index}
                                            className="char-sparkle"
                                            style={{ "--char-idx": index }}
                                            whileHover={{
                                                y: -12,
                                                scale: 1.24,
                                                rotate:
                                                    index % 2 === 0 ? -6 : 6,
                                            }}
                                            transition={{
                                                type: "spring",
                                                stiffness: 420,
                                                damping: 14,
                                            }}
                                        >
                                            {char}
                                        </MotionSpan>
                                    ),
                            )}
                        </h1>
                    </div>

                    <p className="subtitle-shimmer">
                        Xin chào! Mình là sinh viên ngành{" "}
                        <span className="highlight-multicolor">
                            {STUDENT_INFO.major}
                        </span>{" "}
                        — đam mê xây dựng giao diện Web hiện đại với{" "}
                        <code>React</code> + <code>Vite</code> cùng hiệu ứng
                        chuyển động tương tác.
                    </p>
                </MotionDiv>

                {/* Interactive LED Student Badges */}
                <div className="student-badges">
                    <MotionDiv
                        className="led-badge-card"
                        style={{
                            "--badge-c1": "#22d3ee",
                            "--badge-c2": "#a855f7",
                        }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => copyText("mssv", STUDENT_INFO.mssv)}
                        title="Nhấn để sao chép MSSV"
                    >
                        <IdCard size={18} color="#22d3ee" />
                        <span className="badge-label">MSSV:</span>
                        <span className="badge-value">{STUDENT_INFO.mssv}</span>
                        {copiedField === "mssv" ? (
                            <span className="copied-toast">Đã chép!</span>
                        ) : (
                            <Copy size={14} opacity={0.65} />
                        )}
                    </MotionDiv>

                    <MotionDiv
                        className="led-badge-card"
                        style={{
                            "--badge-c1": "#fbbf24",
                            "--badge-c2": "#f43f5e",
                        }}
                        whileTap={{ scale: 0.96 }}
                        onClick={triggerFireworks}
                    >
                        <Hash size={18} color="#fbbf24" />
                        <span className="badge-label">STT:</span>
                        <span className="badge-value">{STUDENT_INFO.stt}</span>
                    </MotionDiv>

                    <MotionDiv
                        className="led-badge-card"
                        style={{
                            "--badge-c1": "#ec4899",
                            "--badge-c2": "#8b5cf6",
                        }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() =>
                            copyText("class", STUDENT_INFO.className)
                        }
                        title="Nhấn để sao chép Lớp"
                    >
                        <GraduationCap size={18} color="#ec4899" />
                        <span className="badge-label">Lớp:</span>
                        <span className="badge-value">
                            {STUDENT_INFO.className}
                        </span>
                        {copiedField === "class" && (
                            <span className="copied-toast">Đã chép!</span>
                        )}
                    </MotionDiv>

          <MotionDiv
            className="led-badge-card"
            style={{ '--badge-c1': '#10b981', '--badge-c2': '#22d3ee' }}
            whileTap={{ scale: 0.96 }}
            onClick={triggerFireworks}
          >
            <Cpu size={18} color="#10b981" />
            <span className="badge-label">Ngành:</span>
            <span className="badge-value text-sans">{STUDENT_INFO.major}</span>
          </MotionDiv>
        </div>

                {/* Preserved Vite Counter Button with Chasing LED & Fireworks */}
                <div className="counter-actions">
                    <MotionButton
                        type="button"
                        className="counter"
                        whileTap={{ scale: 0.94 }}
                        onClick={triggerFireworks}
                    >
                        <Zap size={18} color="#fbbf24" />
                        <span>
                            Bắn tim &amp; Năng lượng LED • Count is {count}
                        </span>
                    </MotionButton>
                </div>
            </section>

            {/* Signature Vite Ticks Divider with Traveling RGB Laser */}
            <div className="ticks">
                <div className="laser-beam" />
            </div>

            {/* Preserved 2-Column #next-steps Grid with Mouse Spotlight Hover */}
            <section id="next-steps">
                <SpotlightPanel id="docs">
                    <div className="panel-header">
                        <div className="panel-icon-box">
                            <UserCheck size={20} />
                        </div>
                        <div>
                            <h2>Thông tin giới thiệu sinh viên</h2>
                        </div>
                    </div>
                    <p className="panel-desc">
                        Hồ sơ định danh học tập môn Ứng dụng Web — rê chuột lên
                        từng dòng để xem hiệu ứng LED tương tác.
                    </p>

                    <div className="info-list">
                        <div className="info-row">
                            <span className="info-key">
                                <Award size={16} color="#22d3ee" /> Họ và tên
                            </span>
                            <span className="info-val rainbow-text">
                                {STUDENT_INFO.fullName}
                            </span>
                        </div>

                        <div className="info-row">
                            <span className="info-key">
                                <IdCard size={16} color="#a855f7" /> Mã số sinh
                                viên (MSSV)
                            </span>
                            <span className="info-val">
                                {STUDENT_INFO.mssv}
                            </span>
                        </div>

                        <div className="info-row">
                            <span className="info-key">
                                <Hash size={16} color="#fbbf24" /> Số thứ tự
                                (STT)
                            </span>
                            <span className="info-val">
                                #{STUDENT_INFO.stt}
                            </span>
                        </div>

                        <div className="info-row">
                            <span className="info-key">
                                <BookOpen size={16} color="#f43f5e" /> Lớp sinh hoạt
                            </span>
                            <span className="info-val">
                                {STUDENT_INFO.className}
                            </span>
                        </div>

                        <div className="info-row">
                            <span className="info-key">
                                <Cpu size={16} color="#10b981" /> Chuyên ngành
                            </span>
                            <span className="info-val text-sans">
                                {STUDENT_INFO.major}
                            </span>
                        </div>
                    </div>

                    <div className="tech-tags">
                        {TECH_STACK.map((tag) => (
                            <span key={tag} className="tech-tag">
                                ✦ {tag}
                            </span>
                        ))}
                    </div>
                </SpotlightPanel>

                <SpotlightPanel id="social">
                    <div className="panel-header">
                        <div className="panel-icon-box">
                            <Code2 size={20} color="#f43f5e" />
                        </div>
                        <div>
                            <h2>Công nghệ &amp; Liên kết nhanh</h2>
                        </div>
                    </div>
                    <p className="panel-desc">
                        Kết hợp kiến trúc mặc định của Vite + React với thư viện
                        Motion 3D, Canvas Sparkles và LED Conic CSS.
                    </p>

                    <div className="skill-bars">
                        {SKILLS.map((skill) => (
                            <div key={skill.label} className="skill-item">
                                <div className="skill-top">
                                    <span>{skill.label}</span>
                                    <span className="highlight-multicolor">
                                        {skill.level}
                                    </span>
                                </div>
                                <div className="skill-track">
                                    <MotionDiv
                                        className="skill-fill"
                                        initial={{ width: 0 }}
                                        animate={{ width: skill.level }}
                                        transition={{
                                            duration: 1.2,
                                            ease: "easeOut",
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <ul>
                        <li>
                            <button
                                type="button"
                                className="action-link"
                                onClick={() => copyText("all", fullSummary)}
                            >
                                {copiedField === "all" ? (
                                    <Check size={16} color="#10b981" />
                                ) : (
                                    <Copy size={16} color="#22d3ee" />
                                )}
                                {copiedField === "all"
                                    ? "Đã chép hồ sơ!"
                                    : "Chép toàn bộ thông tin"}
                            </button>
                        </li>
                        <li>
                            <a
                                href="https://vite.dev/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                <img className="logo" src={viteLogo} alt="" />
                                Explore Vite
                            </a>
                        </li>
                        <li>
                            <a
                                href="https://react.dev/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                <img
                                    className="button-icon"
                                    src={reactLogo}
                                    alt=""
                                />
                                React Docs
                            </a>
                        </li>
                    </ul>
                </SpotlightPanel>
            </section>

            <div className="ticks">
                <div className="laser-beam" />
            </div>

            <footer id="spacer">
                <span className="footer-signature">
                    ✦{" "}
                    <strong className="highlight-multicolor">
                        {STUDENT_INFO.fullName}
                    </strong>{" "}
                    • MSSV: {STUDENT_INFO.mssv} • STT: {STUDENT_INFO.stt} •{" "}
                    {STUDENT_INFO.className}
                </span>
                <span>
                    Ngành {STUDENT_INFO.major} • Powered by React &amp; Vite
                </span>
            </footer>
        </>
    );
}

export default App;
