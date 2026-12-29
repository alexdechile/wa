import React, { useEffect, useRef, useState } from 'react';

const SEASON_START = '2026-12-29';
const SEASON_END = '2027-01-07';

/**
 * Determina si hoy en Chile (America/Santiago) corresponde mostrar el saludo de
 * Año Nuevo 2027. Al terminar la fecha se oculta solo, sin requerir deploy.
 */
export function isNewYearSeason(now: Date = new Date()): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Santiago',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);

    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (!year || !month || !day) return false;

    const today = `${year}-${month}-${day}`;
    return today >= SEASON_START && today <= SEASON_END;
  } catch {
    return false;
  }
}

/**
 * Permite previsualizar o compartir el saludo en cualquier fecha con
 * `?saludo=2027`.
 */
export function shouldForceGreeting(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('saludo') === '2027';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  gravity: number;
  kind: 'spark' | 'confetti';
  rotation: number;
  vr: number;
}

const PALETTE = [
  '#fbbf24', // amber-400 (dorado)
  '#fde68a', // amber-200 (champán)
  '#f59e0b', // amber-500 (oro cálido)
  '#ffffff', // blanco brillante
  '#38bdf8', // sky-400 (celeste Comerza)
  '#93c5fd', // blue-300
  '#fb7185', // rose-400 (toque festivo)
];

function spawnBurst(particles: Particle[], cx: number, cy: number, count: number) {
  const baseColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const speed = 2.2 + Math.random() * 5.6;
    const color = Math.random() < 0.55 ? baseColor : PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const isConfetti = Math.random() < 0.25;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (isConfetti ? 1.2 : 0),
      alpha: 1,
      decay: isConfetti ? 0.008 + Math.random() * 0.008 : 0.012 + Math.random() * 0.014,
      size: isConfetti ? 4 + Math.random() * 5 : 1.8 + Math.random() * 2.6,
      color,
      gravity: isConfetti ? 0.09 : 0.065,
      kind: isConfetti ? 'confetti' : 'spark',
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.24,
    });
  }
}

interface NewYearGreetingProps {
  onClose: () => void;
}

export const NewYearGreeting: React.FC<NewYearGreetingProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [closing, setClosing] = useState(false);

  const handleClose = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, 220);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles: Particle[] = [];

    // Triple estallido inicial para que haga "pop" apenas se conecta
    spawnBurst(particles, width * 0.24, height * 0.28, 48);
    spawnBurst(particles, width * 0.76, height * 0.26, 48);
    spawnBurst(particles, width * 0.5, height * 0.18, 56);

    let lastBurstAt = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (now - lastBurstAt > 1100 + Math.random() * 600) {
        lastBurstAt = now;
        const bx = width * (0.14 + Math.random() * 0.72);
        const by = height * (0.12 + Math.random() * 0.42);
        spawnBurst(particles, bx, by, 38);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + p.gravity;
        p.alpha -= p.decay;
        p.rotation += p.vr;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        if (p.kind === 'confetti') {
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 ny-backdrop-in ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(30, 58, 138, 0.86) 0%, rgba(15, 23, 66, 0.93) 65%, rgba(9, 13, 38, 0.97) 100%)',
        backdropFilter: 'blur(6px)',
      }}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ny-greeting-title"
    >
      {/* Fuegos artificiales y confeti */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Tarjeta principal con pop-in */}
      <div
        className={`relative z-10 w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#1f2e7a] via-[#182260] to-[#111947] p-7 sm:p-9 text-center text-white transition-transform duration-200 ny-card-pop ${
          closing ? 'scale-90' : 'scale-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Brillo superior decorativo */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, #fbbf24 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        {/* Botón cerrar */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Cerrar saludo de Año Nuevo"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xl leading-none text-white/80 transition hover:bg-white/20 hover:text-white focus:outline-none focus:ring-2 focus:ring-amber-300"
        >
          ×
        </button>

        {/* Etiqueta superior */}
        <p className="relative inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-1 text-xs sm:text-sm font-semibold tracking-widest uppercase text-amber-200">
          <span aria-hidden="true">✨</span>
          <span>Comerza te saluda</span>
          <span aria-hidden="true">✨</span>
        </p>

        {/* Año gigante con gradiente metálico dorado */}
        <div
          className="relative mt-3 select-none font-bold leading-none ny-gold-text ny-float"
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(5rem, 18vw, 7.2rem)',
            letterSpacing: '0.06em',
          }}
        >
          2027
        </div>

        {/* Título */}
        <h2
          id="ny-greeting-title"
          className="relative mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
        >
          ¡Feliz Año Nuevo!
        </h2>

        {/* Mensaje */}
        <p className="relative mt-4 text-base sm:text-lg leading-relaxed text-blue-100/90">
          Gracias por construir y confiar en nosotros durante este año. Que el{' '}
          <strong className="font-semibold text-amber-300">2027</strong> llegue cargado de grandes
          proyectos, salud y éxito.
        </p>

        {/* Acción principal */}
        <button
          type="button"
          onClick={handleClose}
          className="relative mt-7 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 px-8 py-3.5 text-base sm:text-lg font-extrabold text-[#182260] shadow-lg shadow-amber-500/30 transition transform hover:scale-105 hover:brightness-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-amber-300/70"
        >
          <span>¡Vamos por el 2027!</span>
          <span aria-hidden="true">🥂</span>
        </button>
      </div>
    </div>
  );
};
