import { useEffect, useRef, useState } from "react";
import {
    motion,
    useMotionValue,
    useScroll,
    useSpring,
    useTransform,
} from "motion/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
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
// Các ký tự mã nguồn lấp lánh bay theo con trỏ chuột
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
    "Viền LED RGB",
    "Hiệu ứng UI/UX",
];

const MARQUEE_ITEMS = [
    "LÊ MINH TRÍ",
    "MSSV 501240045",
    "CÔNG NGHỆ THÔNG TIN",
    "LỚP CD24CT2",
    "REACT 19 + VITE",
    "SÁNG TẠO MỖI NGÀY",
];

const SKILLS = [
    { label: "Giao diện React & Web hiện đại", level: "92%" },
    { label: "Hiệu ứng CSS, Neon LED & Motion 3D", level: "95%" },
    { label: "Tư duy Lập trình & Giải quyết vấn đề (CNTT)", level: "89%" },
];

const BUILD_SELECTOR =
    ".led-pill, h1, h2, .subtitle-shimmer, .led-badge-card, .panel-desc, .info-row, .tech-tag, .skill-item, #next-steps ul li, #spacer";
const AGENT_NAMES = ["Atlas", "Nova", "Pixel", "Orbit", "Echo", "Flux", "Kite", "Mira", "Byte", "Iris", "Zen", "Dash"];
const TERMINAL_LINES = [
    "ĐANG XÂY DỰNG GIAO DIỆN WEB // LÊ MINH TRÍ",
    "const yTuong = sangTao.map(hienThucHoa)",
    "12 TRỎ CHUỘT ĐANG HOẠT ĐỘNG // ĐỒNG BỘ",
    "REACT + MOTION // GIAO DIỆN SẴN SÀNG",
];

/*
 * Lớp Canvas hiệu ứng đàn trỏ chuột khi cuộn & đuôi trỏ bám chuột (60fps):
 *  - Lúc mới tải trang giữ giao diện gọn nhẹ, không phóng trỏ hàng loạt.
 *  - Khi người dùng bắt đầu cuộn (lên hoặc xuống), đàn trỏ nhiều màu bay tới
 *    các phần tử đang hiển thị, gõ chữ dần và kích hoạt hiệu ứng quét chữ.
 *  - Tối ưu GPU: không dùng shadowBlur trên canvas, tự dừng rAF khi rảnh,
 *    không ép tính lại layout (reflow) trong vòng lặp.
 */
function CursorSparkleCanvas({ enabled }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!enabled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const ctx = canvas.getContext("2d");

        let vw = 0;
        let vh = 0;
        let dpr = 1;
        let rafId = 0;
        let running = false;
        const particles = [];
        const agents = [];
        const timers = new Set();

        const later = (fn, ms) => {
            const id = window.setTimeout(() => {
                timers.delete(id);
                fn();
            }, ms);
            timers.add(id);
        };

        const resize = () => {
            vw = window.innerWidth;
            vh = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 1.75);
            canvas.width = Math.round(vw * dpr);
            canvas.height = Math.round(vh * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize);

        const ensureLoop = () => {
            if (running || reduceMotion) return;
            running = true;
            rafId = requestAnimationFrame(render);
        };

        // ---------- Đuôi con trỏ chuột (mũi tên nhỏ + ký tự code) ----------
        let lastX = -100;
        let lastY = -100;
        const onPointerMove = (e) => {
            if (e.pointerType !== "mouse") return;
            if (Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) < 10) return;
            lastX = e.clientX;
            lastY = e.clientY;
            const sy = window.scrollY;
            const count = 3;
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 0.6 + Math.random() * 1.3;
                particles.push({
                    x: e.clientX,
                    y: e.clientY + sy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    size: 8.5 + Math.random() * 4.5,
                    color: SPARKLE_COLORS[(Math.random() * SPARKLE_COLORS.length) | 0],
                    label: i === 0 && Math.random() < 0.24 ? SWARM_DATA[(Math.random() * SWARM_DATA.length) | 0] : "",
                    born: performance.now(),
                    life: 1,
                    decay: 0.024 + Math.random() * 0.008,
                    rotation: Math.random() * Math.PI,
                    rotSpeed: (Math.random() - 0.5) * 0.09,
                });
            }
            if (particles.length > 150) particles.splice(0, particles.length - 150);
            ensureLoop();
        };

        // ---------- Trạng thái cuộn trang & đàn trỏ bay tới render chữ ----------
        const elements = [...document.querySelectorAll(BUILD_SELECTOR)];
        let hasScrolled = window.scrollY > 4;
        let previousScrollY = window.scrollY;
        let scrollDirection = 1;
        let lastScrollAt = 0;
        let buildOrder = 0;

        const spawnAgentsOnScroll = () => {
            if (reduceMotion) return;
            const now = performance.now();
            const currentScrollY = window.scrollY;
            if (currentScrollY !== previousScrollY) {
                scrollDirection = currentScrollY > previousScrollY ? 1 : -1;
                previousScrollY = currentScrollY;
            }
            if (currentScrollY > 4) hasScrolled = true;
            if (!hasScrolled) return;
            if (now - lastScrollAt < 210) return;
            lastScrollAt = now;

            const maxText = vw < 600 ? 18 : 32;
            const visible = [];
            for (let i = 0; i < elements.length; i++) {
                const el = elements[i];
                const rect = el.getBoundingClientRect();
                if (rect.bottom > 64 && rect.top < vh - 70 && rect.width > 0) {
                    const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, maxText);
                    if (text) visible.push({ rect, text });
                }
                if (visible.length >= (vw < 600 ? 5 : 8)) break;
            }

            visible.forEach(({ rect, text }, index) => {
                const layers = scrollDirection > 0 ? (vw < 600 ? 2 : 3) : 1;
                for (let layer = 0; layer < layers; layer++) {
                    const color = SPARKLE_COLORS[(index + layer) % SPARKLE_COLORS.length];
                    agents.push({
                        x: Math.random() * vw,
                        y: scrollDirection > 0 ? currentScrollY + vh - 8 : currentScrollY + 12,
                        tx: rect.left + Math.min(rect.width * (0.15 + Math.random() * 0.65), vw - 28),
                        ty: currentScrollY + Math.min(vh - 86, Math.max(40, rect.top + rect.height * 0.5 + (layer - 1) * 8)),
                        color,
                        name: AGENT_NAMES[(index + layer + ((now / 210) | 0)) % AGENT_NAMES.length],
                        text: scrollDirection > 0 && layer === 0 ? text : "",
                        speed: 1.25 + Math.random() * 0.65,
                        phase: Math.random() * Math.PI * 2,
                        life: 1,
                        rendered: false,
                    });
                }
            });

            if (agents.length > 44) agents.splice(0, agents.length - 44);
            if (agents.length) ensureLoop();
        };

        const observer = "IntersectionObserver" in window && !reduceMotion
            ? new IntersectionObserver(
                (entries) => {
                    if (!hasScrolled && window.scrollY <= 4) return;
                    hasScrolled = true;
                    entries.forEach(({ isIntersecting, target }) => {
                        if (!isIntersecting && scrollDirection >= 0) return;
                        if (scrollDirection < 0) {
                            target.classList.remove("swarm-build-in", "swarm-fade-away");
                            requestAnimationFrame(() => {
                                target.classList.add("swarm-fade-away");
                            });
                            later(() => target.classList.remove("swarm-fade-away"), 600);
                            return;
                        }
                        target.classList.remove("swarm-fade-away", "swarm-build-in");
                        target.style.setProperty("--build-delay", `${Math.min((buildOrder++ % 6) * 55, 280)}ms`);
                        requestAnimationFrame(() => {
                            target.classList.add("swarm-build-in");
                        });
                        later(() => {
                            target.classList.remove("swarm-build-in");
                            target.style.removeProperty("--build-delay");
                        }, 1150);
                    });
                },
                { threshold: 0.14 },
            )
            : null;

        if (observer) {
            elements.forEach((el) => observer.observe(el));
        }

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("scroll", spawnAgentsOnScroll, { passive: true });

        const drawCursor = (cx, cy, size, rot) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rot);
            ctx.beginPath();
            ctx.moveTo(-size * 0.25, -size * 0.55);
            ctx.lineTo(size * 0.5, size * 0.38);
            ctx.lineTo(size * 0.06, size * 0.34);
            ctx.lineTo(-size * 0.12, size * 0.66);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        };

        function render(now) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, vw, vh);
            const sy = window.scrollY;
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";

            for (let i = agents.length - 1; i >= 0; i--) {
                const a = agents[i];
                const dx = a.tx - a.x;
                const dy = a.ty - a.y;
                a.phase += 0.08;
                a.x += dx * 0.08 * a.speed;
                a.y += dy * 0.08 * a.speed + Math.sin(a.phase) * 0.35;

                if (Math.hypot(dx, dy) < 18 && !a.rendered) {
                    a.rendered = true;
                    if (a.text && particles.length < 140) {
                        particles.push({
                            x: a.tx,
                            y: a.ty,
                            vx: 0,
                            vy: -0.22,
                            size: 8,
                            color: a.color,
                            label: a.text,
                            born: now,
                            life: 1,
                            decay: 0.011,
                            rotation: 0,
                            rotSpeed: 0,
                        });
                    }
                }
                if (a.rendered) a.life -= 0.022;
                if (a.life <= 0) {
                    agents.splice(i, 1);
                    continue;
                }

                const screenY = a.y - sy;
                if (screenY < -40 || screenY > vh + 40) continue;
                const size = vw < 600 ? 15 : 19;
                const angle = Math.atan2(dy, dx) + Math.PI / 2;
                ctx.fillStyle = a.color;
                ctx.globalAlpha = a.life * 0.24;
                drawCursor(a.x, screenY, size * 1.85, angle);
                ctx.globalAlpha = a.life;
                drawCursor(a.x, screenY, size, angle);
                ctx.font = "600 11px 'JetBrains Mono', monospace";
                ctx.fillText(a.name, a.x + 10, screenY + 14);
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.97;
                p.vy = p.vy * 0.97 + 0.008;
                p.rotation += p.rotSpeed;
                p.life -= p.decay;
                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                const py = p.y - sy;
                if (py < -36 || py > vh + 36) continue;
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.life * 0.22;
                drawCursor(p.x, py, p.size * 1.6, p.rotation);
                ctx.globalAlpha = p.life;
                drawCursor(p.x, py, p.size, p.rotation);
                if (p.label) {
                    ctx.font = `600 ${Math.max(11, Math.round(p.size * 1.4))}px 'JetBrains Mono', monospace`;
                    const typed = Math.min(p.label.length, ((now - p.born) / 42) | 0);
                    const slice = p.label.slice(0, typed);
                    ctx.fillText(slice, p.x + p.size * 0.65, py - p.size * 0.55);
                    if (typed < p.label.length && ((now / 260) | 0) % 2 === 0) {
                        ctx.fillRect(p.x + p.size * 0.65 + ctx.measureText(slice).width + 2, py - 6, 5, 11);
                    }
                }
            }

            if (agents.length) {
                const w = Math.min(500, vw - 32);
                const cy = vh - 58;
                const line = TERMINAL_LINES[((now / 5200) | 0) % TERMINAL_LINES.length];
                const chars = Math.min(((now % 5200) / 55) | 0, Math.max(12, ((w - 50) / 7) | 0));
                ctx.globalAlpha = 0.9;
                ctx.fillStyle = "rgba(3, 9, 18, 0.88)";
                ctx.strokeStyle = "rgba(34, 211, 238, 0.48)";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.roundRect(16, cy, w, 42, 8);
                ctx.fill();
                ctx.stroke();
                ctx.font = "600 11px 'JetBrains Mono', monospace";
                ctx.fillStyle = "#22d3ee";
                ctx.fillText(`> ${line.slice(0, chars)}`, 28, cy + 21);
                ctx.fillStyle = "#a3e635";
                ctx.fillRect(Math.min(36 + chars * 7, 16 + w - 16), cy + 13, 6, 15);
            }
            ctx.globalAlpha = 1;

            if (agents.length || particles.length) {
                rafId = requestAnimationFrame(render);
            } else {
                running = false;
                ctx.clearRect(0, 0, vw, vh);
            }
        }

        return () => {
            cancelAnimationFrame(rafId);
            running = false;
            observer?.disconnect();
            timers.forEach((id) => window.clearTimeout(id));
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("scroll", spawnAgentsOnScroll);
            elements.forEach((el) => {
                el.classList.remove("swarm-build-in", "swarm-fade-away");
                el.style.removeProperty("--build-delay");
            });
        };
    }, [enabled]);

    if (!enabled) return null;
    return (
        <canvas ref={canvasRef} className="sparkle-canvas" aria-hidden="true" />
    );
}

/* Quầng sáng bám theo trỏ chuột: chỉ dịch chuyển bằng transform (GPU), giới hạn 1 lần/khung hình. */
function AmbientSpotlight() {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            el.style.transform = `translate3d(${window.innerWidth / 2}px, ${window.innerHeight * 0.3}px, 0)`;
            return;
        }
        let x = window.innerWidth / 2;
        let y = window.innerHeight * 0.35;
        let raf = 0;
        const apply = () => {
            raf = 0;
            el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        };
        apply();
        const onMove = (e) => {
            x = e.clientX;
            y = e.clientY;
            if (!raf) raf = requestAnimationFrame(apply);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", onMove);
        };
    }, []);

    return <div ref={ref} className="ambient-spotlight" aria-hidden="true" />;
}

function SpotlightPanel({ id, children }) {
    const panelRef = useRef(null);
    const frame = useRef(0);
    const pos = useRef({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        pos.current = { x: e.clientX, y: e.clientY };
        if (frame.current) return;
        frame.current = requestAnimationFrame(() => {
            frame.current = 0;
            const el = panelRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            el.style.setProperty("--card-x", `${pos.current.x - rect.left}px`);
            el.style.setProperty("--card-y", `${pos.current.y - rect.top}px`);
        });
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

    // Giá trị nghiêng 3D bằng Motion cho khối logo React + Vite
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const smoothX = useSpring(mouseX, { stiffness: 220, damping: 20 });
    const smoothY = useSpring(mouseY, { stiffness: 220, damping: 20 });
    const rotateX = useTransform(smoothY, [-0.5, 0.5], [18, -18]);
    const rotateY = useTransform(smoothX, [-0.5, 0.5], [-22, 22]);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    // Cuộn bánh xe chuột mượt bằng Lenis (trên điện thoại giữ cuộn cảm ứng mặc định).
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const lenis = new Lenis({
            autoRaf: true,
            lerp: 0.085,
            smoothWheel: true,
            wheelMultiplier: 0.95,
        });
        return () => lenis.destroy();
    }, []);

    const { scrollYProgress } = useScroll();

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
            <AmbientSpotlight />
            <MotionDiv
                className="scroll-progress"
                style={{ scaleX: scrollYProgress }}
                aria-hidden="true"
            />
            <CursorSparkleCanvas enabled={sparklesOn} />

            {/* Thanh trạng thái & nút đổi giao diện phía trên */}
            <header className="top-bar">
                <div className="brand-chip">
                    <span className="live-dot" />
                    <img
                        src={reactLogo}
                        className="brand-react-logo"
                        alt="Logo React"
                    />
                    <span>TRIKUN <span className="brand-subtitle">/ HỒ SƠ CÁ NHÂN</span></span>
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

            {/* Khối trung tâm Hero (giữ cấu trúc mặc định #center của Vite) */}
            <section id="center">
                <MotionDiv
                    className="hero-perspective"
                    onMouseMove={handleHeroMove}
                    onMouseLeave={handleHeroLeave}
                    onClick={triggerFireworks}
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

                <div>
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
                </div>

                {/* Các thẻ thông tin sinh viên có viền LED tương tác */}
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

                {/* Nút đếm năng lượng giữ cấu trúc Vite kèm viền LED & pháo hoa */}
                <div className="counter-actions">
                    <MotionButton
                        type="button"
                        className="counter"
                        whileTap={{ scale: 0.94 }}
                        onClick={triggerFireworks}
                    >
                        <Zap size={18} color="#fbbf24" />
                        <span>
                            Bắn tim &amp; Năng lượng LED • Lượt: {count}
                        </span>
                    </MotionButton>
                </div>
            </section>

            {/* Thanh ngăn cách đặc trưng của Vite kèm tia laser RGB chạy ngang */}
            <div className="ticks">
                <div className="laser-beam" />
            </div>

            {/* Lưới 2 cột #next-steps mặc định kèm hiệu ứng đèn spotlight theo chuột */}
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
                                        style={{ width: skill.level, originX: 0 }}
                                        initial={{ scaleX: 0 }}
                                        whileInView={{ scaleX: 1 }}
                                        viewport={{ once: true, amount: 0.6 }}
                                        transition={{
                                            duration: 1.1,
                                            ease: [0.16, 1, 0.3, 1],
                                            delay: 0.25,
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
                                Khám phá Vite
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
                                Tài liệu React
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
                    Ngành {STUDENT_INFO.major} • Xây dựng với React &amp; Vite
                </span>
            </footer>
        </>
    );
}

export default App;
