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
    Crown,
    Flame,
    GraduationCap,
    Hash,
    IdCard,
    Moon,
    Sparkles,
    Sun,
    UserCheck,
    WandSparkles,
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
const AGENT_NAMES = ["Atlas", "Nova", "Pixel", "Orbit", "Echo", "Flux", "Kite", "Mira", "Byte", "Iris", "Zen", "Dash"];
const TERMINAL_LINES = [
    "ĐANG ĐỒNG BỘ GIAO DIỆN // LÊ MINH TRÍ",
    "const yTuong = sangTao.map(hienThucHoa)",
    "TRỎ CHUỘT ĐA SẮC // 60FPS MƯỢT MÀ",
    "REACT + VITE // GIAO DIỆN SẴN SÀNG",
];
const SCROLL_TARGET_SELECTOR =
    "#next-steps .panel-header, #next-steps .panel-desc, #next-steps .info-row, #next-steps .skill-item, #next-steps .tech-tag, #next-steps ul li, #spacer";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const quad = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;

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
const VIP_ROLES = [
    "⚡ Sinh viên Công nghệ thông tin • K24",
    "✨ Đam mê React 19 & Giao diện tương tác",
    "🚀 Lớp CD24CT2 • MSSV 501240045 • STT #32",
];

/*
 * Lớp Canvas hiệu ứng con trỏ chuột 60fps:
 *  - Đuôi con trỏ khi rê & nhấn chuột: mũi tên trỏ nhiều màu, sao 4 cánh và mã code nhỏ.
 *  - Khi cuộn xuống từng div/thành phần: đàn trỏ chuột bay từ ngoài hướng thẳng
 *    vào đúng div đó (kèm tia dẫn hướng mảnh) để xây nên thông tin mượt mà bằng
 *    opacity + transform trên GPU — không dùng clip-path nên không bao giờ bị vỡ/cắt chữ.
 */
function CursorSparkleCanvas({ enabled, vipDense }) {
    const canvasRef = useRef(null);
    const vipRef = useRef(vipDense);

    useEffect(() => {
        vipRef.current = vipDense;
    }, [vipDense]);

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
        let agentSeq = 0;
        const particles = [];
        const agents = [];
        const timers = new Set();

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

        const spawnCursorTrail = (x, y, count, speedScale, withCode) => {
            const sy = window.scrollY;
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = (0.55 + Math.random() * 1.3) * speedScale;
                particles.push({
                    x,
                    y: y + sy,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 0.15,
                    size: 7.5 + Math.random() * 4,
                    kind: i % 2 === 0 ? "cursor" : "star",
                    color: SPARKLE_COLORS[(Math.random() * SPARKLE_COLORS.length) | 0],
                    label:
                        withCode && i === 0 && Math.random() < 0.25
                            ? SWARM_DATA[(Math.random() * SWARM_DATA.length) | 0]
                            : "",
                    life: 1,
                    decay: 0.026 + Math.random() * 0.01,
                    rotation: Math.random() * Math.PI,
                    rotSpeed: (Math.random() - 0.5) * 0.1,
                });
            }
            const maxParticles = vipRef.current ? 190 : 100;
            if (particles.length > maxParticles) {
                particles.splice(0, particles.length - maxParticles);
            }
            ensureLoop();
        };

        // ---------- Đuôi trỏ bám theo con trỏ chuột của người dùng ----------
        let lastX = -100;
        let lastY = -100;
        const onPointerMove = (e) => {
            if (e.pointerType !== "mouse") return;
            const minDist = vipRef.current ? 7 : 12;
            if (Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) < minDist) return;
            lastX = e.clientX;
            lastY = e.clientY;
            spawnCursorTrail(e.clientX, e.clientY, vipRef.current ? 5 : 3, 1.05, true);
        };

        const onClick = (e) => {
            spawnCursorTrail(e.clientX, e.clientY, vipRef.current ? 22 : 12, 2.1, true);
        };

        // ---------- Đàn trỏ bay hướng về từng div để xây nên thông tin khi cuộn lên/xuống ----------
        const buildTargets = [...document.querySelectorAll(SCROLL_TARGET_SELECTOR)];
        const elTimers = new WeakMap();

        const clearElTimer = (el) => {
            const id = elTimers.get(el);
            if (id) {
                window.clearTimeout(id);
                timers.delete(id);
                elTimers.delete(el);
            }
        };

        const spawnBuildersForDiv = (rect, delayMs, order, dir = 1) => {
            const sy = window.scrollY;
            const count = vw < 600 ? 2 : vipRef.current ? 4 : 2;
            const now = performance.now();

            for (let k = 0; k < count; k++) {
                const tx = Math.min(
                    vw - 24,
                    Math.max(18, rect.left + rect.width * (0.12 + (k / count) * 0.74 + Math.random() * 0.1)),
                );
                const ty =
                    sy +
                    Math.min(
                        vh - 76,
                        Math.max(42, rect.top + rect.height * (0.28 + Math.random() * 0.44)),
                    );
                const sx = k === 0 ? -20 : k === 1 ? vw + 20 : Math.random() * vw;
                const syStart = dir > 0 ? sy + vh + 24 : sy - 24;

                agents.push({
                    sx,
                    sy: syStart,
                    cx: (sx + tx) * 0.5 + (Math.random() - 0.5) * 200,
                    cy: (syStart + ty) * 0.5 + (dir > 0 ? 44 : -44),
                    tx,
                    ty,
                    trail: [],
                    start: now + delayMs * 0.4 + k * 48,
                    dur: 430 + k * 55,
                    color: SPARKLE_COLORS[(order + k) % SPARKLE_COLORS.length],
                    name: AGENT_NAMES[agentSeq++ % AGENT_NAMES.length],
                    beam: true,
                    landed: false,
                    fade: 1,
                });
            }
            const maxAgents = vipRef.current ? 42 : 20;
            if (agents.length > maxAgents) agents.splice(0, agents.length - maxAgents);
            ensureLoop();
        };

        // Đánh dấu các phần tử ngoài màn hình lúc đầu để chờ đàn trỏ bay tới xây khi cuộn
        const foldLimit = window.innerHeight * 0.93;
        buildTargets.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top > foldLimit || rect.bottom < 0) {
                el.classList.add("div-pending");
            }
        });

        let hasScrolled = window.scrollY > 4;
        let prevScrollY = window.scrollY;
        let scrollDir = 1;

        const revealDiv = (el, rect, delay, order, dir) => {
            clearElTimer(el);
            el.style.setProperty("--build-delay", `${delay}ms`);
            el.style.setProperty("--build-y", dir > 0 ? "18px" : "-18px");
            if (!el.classList.contains("div-pending")) {
                el.classList.add("div-pending");
            }
            el.classList.remove("div-built");
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    el.classList.add("div-built");
                });
            });
            const id = window.setTimeout(() => {
                timers.delete(id);
                elTimers.delete(el);
                el.classList.remove("div-pending", "div-built");
                el.style.removeProperty("--build-delay");
                el.style.removeProperty("--build-y");
            }, delay + 720);
            timers.add(id);
            elTimers.set(el, id);

            if (rect.width > 0 && rect.height > 0) {
                spawnBuildersForDiv(rect, delay, order, dir);
            }
        };

        const observer = new IntersectionObserver(
            (entries) => {
                let order = 0;
                entries.forEach((entry) => {
                    const el = entry.target;
                    if (!entry.isIntersecting) {
                        // Khi div cuộn ra hẳn khỏi màn hình, reset về chờ xây lại cho lượt lướt lên/xuống tiếp theo
                        if (hasScrolled || window.scrollY > 4) {
                            clearElTimer(el);
                            el.classList.remove("div-built");
                            el.classList.add("div-pending");
                        }
                        return;
                    }

                    if (hasScrolled || window.scrollY > 4) {
                        hasScrolled = true;
                        const delay = Math.min(order * 65, 260);
                        revealDiv(el, entry.boundingClientRect, delay, order, scrollDir);
                        order++;
                    } else {
                        clearElTimer(el);
                        el.classList.remove("div-pending", "div-built");
                    }
                });
            },
            { threshold: 0.02, rootMargin: "0px" },
        );

        buildTargets.forEach((el) => observer.observe(el));

        const onScroll = () => {
            const currentSY = window.scrollY;
            if (currentSY !== prevScrollY) {
                scrollDir = currentSY > prevScrollY ? 1 : -1;
                prevScrollY = currentSY;
            }
            if (currentSY > 4) hasScrolled = true;
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("click", onClick, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });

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

        function render(now) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, vw, vh);
            const sy = window.scrollY;
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";

            let activeAgents = 0;
            for (let i = agents.length - 1; i >= 0; i--) {
                const a = agents[i];
                const elapsed = now - a.start;
                if (elapsed < 0) {
                    activeAgents++;
                    continue;
                }

                const t = Math.min(1, elapsed / a.dur);
                const e = easeOutCubic(t);
                const x = quad(a.sx, a.cx, a.tx, e);
                const y = quad(a.sy, a.cy, a.ty, e) - sy;
                const tyScreen = a.ty - sy;
                const angle = Math.atan2(tyScreen - y, a.tx - x) + Math.PI / 2;

                if (t >= 1) {
                    if (!a.landed) {
                        a.landed = true;
                        if (particles.length < 165) {
                            for (let k = 0; k < 3; k++) {
                                const ang = (Math.PI * 2 * k) / 3 + Math.random() * 0.8;
                                particles.push({
                                    x: a.tx,
                                    y: a.ty,
                                    vx: Math.cos(ang) * 0.95,
                                    vy: Math.sin(ang) * 0.95 - 0.2,
                                    size: k === 0 ? 6.5 : 5,
                                    kind: k === 0 ? "cursor" : "star",
                                    color: a.color,
                                    label: k === 0 ? SWARM_DATA[(Math.random() * SWARM_DATA.length) | 0] : "",
                                    life: 1,
                                    decay: 0.024,
                                    rotation: ang,
                                    rotSpeed: 0.08,
                                });
                            }
                        }
                    }
                    a.fade -= 0.045;
                    if (a.fade <= 0) {
                        agents.splice(i, 1);
                        continue;
                    }
                }

                activeAgents++;
                if (y < -40 || y > vh + 40) continue;

                // Lưu vệt chuyển động 5 điểm để vẽ đuôi trỏ mượt như sao băng
                a.trail.push({ x, y: y + sy });
                if (a.trail.length > 6) a.trail.shift();

                if (a.trail.length > 1) {
                    ctx.save();
                    ctx.strokeStyle = a.color;
                    ctx.lineWidth = 2;
                    ctx.globalAlpha = a.fade * 0.32;
                    ctx.beginPath();
                    ctx.moveTo(a.trail[0].x, a.trail[0].y - sy);
                    for (let j = 1; j < a.trail.length; j++) {
                        ctx.lineTo(a.trail[j].x, a.trail[j].y - sy);
                    }
                    ctx.stroke();
                    ctx.restore();
                }

                // Vòng khóa mục tiêu thu nhỏ dần đúng vị trí div đang được xây + tia dẫn hướng
                if (a.beam && t < 0.96) {
                    ctx.save();
                    ctx.strokeStyle = a.color;
                    ctx.globalAlpha = a.fade * 0.3 * (1 - t * 0.4);
                    ctx.lineWidth = 1.2;
                    ctx.setLineDash([4, 4]);
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(a.tx, tyScreen);
                    ctx.stroke();
                    ctx.setLineDash([]);
                    ctx.beginPath();
                    ctx.arc(a.tx, tyScreen, 22 * (1 - t) + 4, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }

                const size = vw < 600 ? 14 : 18;
                ctx.fillStyle = a.color;
                ctx.globalAlpha = a.fade * 0.24;
                drawCursor(x, y, size * 1.75, angle);
                ctx.globalAlpha = a.fade;
                drawCursor(x, y, size, angle);
                ctx.font = "600 11px 'JetBrains Mono', monospace";
                ctx.fillText(a.name, x + 10, y + 13);
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.96;
                p.vy = p.vy * 0.96 + 0.012;
                p.rotation += p.rotSpeed;
                p.life -= p.decay;

                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }

                const py = p.y - sy;
                if (py < -36 || py > vh + 36) continue;
                ctx.fillStyle = p.color;
                if (p.kind === "cursor") {
                    ctx.globalAlpha = p.life * 0.22;
                    drawCursor(p.x, py, p.size * 1.55, p.rotation);
                    ctx.globalAlpha = p.life;
                    drawCursor(p.x, py, p.size, p.rotation);
                } else {
                    ctx.globalAlpha = p.life;
                    drawStar(p.x, py, p.size * 0.85, p.size * 0.28, p.rotation);
                }
                if (p.label) {
                    ctx.font = "600 11px 'JetBrains Mono', monospace";
                    ctx.fillText(p.label, p.x + 8, py - 6);
                }
            }

            if (activeAgents > 0) {
                const w = Math.min(460, vw - 32);
                const cy = vh - 62;
                const line = TERMINAL_LINES[((now / 4200) | 0) % TERMINAL_LINES.length];
                const chars = Math.min(((now % 4200) / 45) | 0, Math.max(12, ((w - 48) / 7) | 0));
                ctx.globalAlpha = 0.9;
                ctx.fillStyle = "rgba(5, 10, 24, 0.9)";
                ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
                ctx.lineWidth = 1.25;
                ctx.beginPath();
                ctx.roundRect(16, cy, w, 46, 10);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "#10b981";
                ctx.beginPath();
                ctx.arc(28, cy + 14, 3.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.font = "700 10px 'JetBrains Mono', monospace";
                ctx.fillStyle = "#c084fc";
                ctx.fillText(`VIP HUD • ${activeAgents} TRỎ ĐANG XÂY DIV`, 38, cy + 14);
                ctx.font = "600 11px 'JetBrains Mono', monospace";
                ctx.fillStyle = "#22d3ee";
                ctx.fillText(`> ${line.slice(0, chars)}`, 26, cy + 32);
                ctx.fillStyle = "#a3e635";
                ctx.fillRect(Math.min(34 + chars * 7, 16 + w - 16), cy + 25, 5, 13);
            }
            ctx.globalAlpha = 1;

            if (agents.length > 0 || particles.length > 0) {
                rafId = requestAnimationFrame(render);
            } else {
                running = false;
                ctx.clearRect(0, 0, vw, vh);
            }
        }

        return () => {
            cancelAnimationFrame(rafId);
            running = false;
            observer.disconnect();
            timers.forEach((id) => window.clearTimeout(id));
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("click", onClick);
            window.removeEventListener("scroll", onScroll);
            buildTargets.forEach((el) => {
                el.classList.remove("div-pending", "div-built");
                el.style.removeProperty("--build-delay");
                el.style.removeProperty("--build-y");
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
    const [turboLed, setTurboLed] = useState(true);
    const [vipDense, setVipDense] = useState(true);
    const [roleIdx, setRoleIdx] = useState(0);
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
    const smoothProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 28 });

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--led-speed",
            turboLed ? "0.95s" : "2.4s",
        );
    }, [turboLed]);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setRoleIdx((i) => (i + 1) % VIP_ROLES.length);
        }, 2800);
        return () => window.clearInterval(timer);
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
            particleCount: 55,
            spread: 78,
            origin: { x, y },
            colors: SPARKLE_COLORS,
        });
    };

    const triggerVipShower = () => {
        setCount((c) => c + 3);
        confetti({
            particleCount: 45,
            angle: 60,
            spread: 65,
            origin: { x: 0.08, y: 0.65 },
            colors: SPARKLE_COLORS,
        });
        confetti({
            particleCount: 45,
            angle: 120,
            spread: 65,
            origin: { x: 0.92, y: 0.65 },
            colors: SPARKLE_COLORS,
        });
    };

    const copyText = (label, text, e) => {
        navigator.clipboard?.writeText(text);
        setCopiedField(label);
        const origin = e
            ? { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
            : { y: 0.55 };
        confetti({
            particleCount: 32,
            spread: 60,
            origin,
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
                style={{ scaleX: smoothProgress }}
                aria-hidden="true"
            />
            <CursorSparkleCanvas enabled={sparklesOn} vipDense={vipDense} />

            {/* Thanh trạng thái & nút điều khiển VIP phía trên */}
            <header className="top-bar">
                <div className="brand-chip">
                    <span className="live-dot" />
                    <img
                        src={reactLogo}
                        className="brand-react-logo"
                        alt="Logo React"
                    />
                    <span>TRIKUN <span className="brand-subtitle">/ HỒ SƠ VIP</span></span>
                    <span className="vip-crown-tag">
                        <Crown size={12} /> PRO
                    </span>
                </div>

                <div className="top-controls">
                    <button
                        type="button"
                        className={`ctrl-btn ${turboLed ? "active" : ""}`}
                        onClick={() => setTurboLed((v) => !v)}
                        title="Bật/tắt tốc độ LED Turbo"
                    >
                        <Flame size={14} color={turboLed ? "#fbbf24" : "currentColor"} />
                        {turboLed ? "LED Turbo" : "LED Êm"}
                    </button>

                    <button
                        type="button"
                        className={`ctrl-btn ${vipDense ? "active" : ""}`}
                        onClick={() => setVipDense((v) => !v)}
                        title="Đổi mật độ đàn trỏ chuột"
                    >
                        <WandSparkles size={14} color={vipDense ? "#22d3ee" : "currentColor"} />
                        {vipDense ? "Trỏ: Siêu VIP" : "Trỏ: Nhẹ"}
                    </button>

                    <button
                        type="button"
                        className="ctrl-btn vip-fire-btn"
                        onClick={triggerVipShower}
                        title="Bắn pháo hoa VIP hai bên"
                    >
                        <Sparkles size={14} color="#f43f5e" />
                        Pháo hoa
                    </button>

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

                    <div className="vip-role-rotator" aria-live="polite">
                        <span key={roleIdx} className="vip-role-text">
                            {VIP_ROLES[roleIdx]}
                        </span>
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

                        <div
                            className="info-row clickable-row"
                            onClick={(e) => copyText("mssv", STUDENT_INFO.mssv, e)}
                            title="Nhấn để sao chép MSSV"
                        >
                            <span className="info-key">
                                <IdCard size={16} color="#a855f7" /> Mã số sinh
                                viên (MSSV)
                            </span>
                            <span className="info-val row-val-group">
                                {STUDENT_INFO.mssv}
                                {copiedField === "mssv" && (
                                    <span className="copied-toast">Đã chép!</span>
                                )}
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

                        <div
                            className="info-row clickable-row"
                            onClick={(e) => copyText("class", STUDENT_INFO.className, e)}
                            title="Nhấn để sao chép Lớp"
                        >
                            <span className="info-key">
                                <BookOpen size={16} color="#f43f5e" /> Lớp sinh hoạt
                            </span>
                            <span className="info-val row-val-group">
                                {STUDENT_INFO.className}
                                {copiedField === "class" && (
                                    <span className="copied-toast">Đã chép!</span>
                                )}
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
