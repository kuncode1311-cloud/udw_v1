import { useEffect, useRef, useState } from "react";
import {
    motion,
    useMotionValue,
    useScroll,
    useSpring,
    useTransform,
} from "motion/react";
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

/*
 * Lớp Canvas hạt sao lấp lánh bám theo con trỏ chuột (60fps):
 *  - Chỉ vẽ các hạt sao 4 cánh nhẹ khi rê chuột hoặc nhấn chuột, không can thiệp
 *    vào cuộn trang và không đọc layout DOM nên cuộn luôn mượt tuyệt đối.
 *  - Tự động dừng vòng lặp requestAnimationFrame khi hạt tan hết (0% CPU lúc rảnh).
 */
function CursorSparkleCanvas({ enabled }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!enabled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const ctx = canvas.getContext("2d");

        let vw = 0;
        let vh = 0;
        let dpr = 1;
        let rafId = 0;
        let running = false;
        const particles = [];

        const resize = () => {
            vw = window.innerWidth;
            vh = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(vw * dpr);
            canvas.height = Math.round(vh * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize);

        const ensureLoop = () => {
            if (running) return;
            running = true;
            rafId = requestAnimationFrame(render);
        };

        const spawnStars = (x, y, count, speedScale) => {
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = (0.45 + Math.random() * 1.35) * speedScale;
                particles.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 0.2,
                    size: 2.6 + Math.random() * 2.6,
                    color: SPARKLE_COLORS[(Math.random() * SPARKLE_COLORS.length) | 0],
                    life: 1,
                    decay: 0.032 + Math.random() * 0.015,
                    rotation: Math.random() * Math.PI,
                    rotSpeed: (Math.random() - 0.5) * 0.12,
                });
            }
            if (particles.length > 56) {
                particles.splice(0, particles.length - 56);
            }
            ensureLoop();
        };

        let lastX = -100;
        let lastY = -100;
        const onPointerMove = (e) => {
            if (e.pointerType !== "mouse") return;
            if (Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) < 16) return;
            lastX = e.clientX;
            lastY = e.clientY;
            spawnStars(e.clientX, e.clientY, 2, 0.85);
        };

        const onClick = (e) => {
            spawnStars(e.clientX, e.clientY, 12, 1.85);
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("click", onClick, { passive: true });

        const drawStar = (cx, cy, outerR, innerR, rot) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rot);
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const r = i % 2 === 0 ? outerR : innerR;
                const a = (i * Math.PI) / 4;
                const x = Math.cos(a) * r;
                const y = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        };

        function render() {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, vw, vh);

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.96;
                p.vy = p.vy * 0.96 + 0.015;
                p.rotation += p.rotSpeed;
                p.life -= p.decay;

                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }

                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                drawStar(p.x, p.y, p.size * 1.5, p.size * 0.5, p.rotation);
            }
            ctx.globalAlpha = 1;

            if (particles.length > 0) {
                rafId = requestAnimationFrame(render);
            } else {
                running = false;
                ctx.clearRect(0, 0, vw, vh);
            }
        }

        return () => {
            cancelAnimationFrame(rafId);
            running = false;
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("click", onClick);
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
                                    <div
                                        className="skill-fill"
                                        style={{ width: skill.level }}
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
