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

interface FortuneSlice {
  label: string;
  emoji: string;
  color: string;
  textColor: string;
  phrases: string[];
}

const FORTUNE_SLICES: FortuneSlice[] = [
  {
    label: 'Proyectos',
    emoji: '🏗️',
    color: '#f59e0b',
    textColor: '#182260',
    phrases: [
      'Ese proyecto que vienes pensando por fin toma forma y avanza mejor de lo esperado.',
      'Este 2027 construyes bases firmes: cada paso que des va a sumar en grande.',
    ],
  },
  {
    label: 'Alianzas',
    emoji: '🤝',
    color: '#1e3a8a',
    textColor: '#fef3c7',
    phrases: [
      'Te cruzarás con gente honesta y resolutiva que te hará el camino mucho más fácil.',
      'Un buen contacto abrirá una puerta que no tenías en el mapa. Confía en tu instinto.',
    ],
  },
  {
    label: 'Abundancia',
    emoji: '💰',
    color: '#0ea5e9',
    textColor: '#0f172a',
    phrases: [
      'Año de buenas decisiones y cuentas claras: tu esfuerzo por fin se paga con creces.',
      'El trabajo bien hecho rinde frutos y te deja más holgura para disfrutar lo tuyo.',
    ],
  },
  {
    label: 'Impulso',
    emoji: '🚀',
    color: '#312e81',
    textColor: '#fde68a',
    phrases: [
      'Vas a sentir un segundo aire: lo que antes parecía cuesta arriba sale más rápido y liviano.',
      'Se destraban trámites y pendientes. ¡Acelera con confianza que el viento sopla a favor!',
    ],
  },
  {
    label: 'Salud',
    emoji: '💪',
    color: '#10b981',
    textColor: '#052e16',
    phrases: [
      'Energía de sobra, buen descanso y calma para disfrutar tanto la pega como el tiempo libre.',
      'Un año equilibrado para cuidarte más y sentirte con ganas desde la mañana.',
    ],
  },
  {
    label: 'Sorpresas',
    emoji: '✨',
    color: '#7c3aed',
    textColor: '#fef9c3',
    phrases: [
      'Prepárate para una muy buena noticia inesperada en la primera mitad del año.',
      'Lo mejor de tu 2027 ni siquiera está en tus planes todavía. ¡Déjate sorprender!',
    ],
  },
  {
    label: 'Éxito',
    emoji: '🎯',
    color: '#fbbf24',
    textColor: '#182260',
    phrases: [
      'Vas directo al blanco: constancia, buen ojo y resultados que te van a llenar de orgullo.',
      'Se reconocen tus logros y tu forma de hacer las cosas. ¡Año redondo!',
    ],
  },
  {
    label: 'Alegría',
    emoji: '🎉',
    color: '#f43f5e',
    textColor: '#fff1f2',
    phrases: [
      'Más risas, mejores momentos en familia y razones de sobra para brindar este 2027.',
      'Se vienen celebraciones merecidas y días livianos de esos que se recuerdan por años.',
    ],
  },
];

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

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

type ViewStep = 'greeting' | 'wheel' | 'result';

interface NewYearGreetingProps {
  onClose: () => void;
}

export const NewYearGreeting: React.FC<NewYearGreetingProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstFnRef = useRef<((count?: number) => void) | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  const [closing, setClosing] = useState(false);
  const [step, setStep] = useState<ViewStep>('greeting');
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedSlice, setSelectedSlice] = useState<FortuneSlice | null>(null);
  const [selectedPhrase, setSelectedPhrase] = useState<string>('');

  const handleClose = () => {
    if (closing) return;
    setClosing(true);
    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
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
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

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

    burstFnRef.current = (count = 56) => {
      spawnBurst(particles, width * 0.25, height * 0.28, count);
      spawnBurst(particles, width * 0.75, height * 0.28, count);
      spawnBurst(particles, width * 0.5, height * 0.2, Math.round(count * 1.15));
    };

    // Triple estallido inicial para que haga "pop" apenas se conecta
    spawnBurst(particles, width * 0.24, height * 0.28, 48);
    spawnBurst(particles, width * 0.76, height * 0.26, 48);
    spawnBurst(particles, width * 0.5, height * 0.18, 56);

    let lastBurstAt = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (now - lastBurstAt > 1200 + Math.random() * 600) {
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
      burstFnRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const spinWheel = () => {
    const sliceCount = FORTUNE_SLICES.length;
    const sliceAngle = 360 / sliceCount;
    const winningIndex = Math.floor(Math.random() * sliceCount);
    const slice = FORTUNE_SLICES[winningIndex];
    const phrase = slice.phrases[Math.floor(Math.random() * slice.phrases.length)];

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setSelectedSlice(slice);
    setSelectedPhrase(phrase);
    setStep('wheel');

    if (prefersReducedMotion) {
      setIsSpinning(false);
      setStep('result');
      return;
    }

    // Calculamos rotación exacta para que el centro del segmento ganador quede bajo la flecha superior (0°)
    const targetSliceCenter = winningIndex * sliceAngle + sliceAngle / 2;
    const jitter = (Math.random() - 0.5) * sliceAngle * 0.55;
    const desiredMod = (360 - (targetSliceCenter + jitter)) % 360;

    setIsSpinning(true);
    // Dos frames aseguran que el navegador pinte el ángulo inicial antes de aplicar la transición CSS
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setWheelRotation((prev) => {
          const currentMod = ((prev % 360) + 360) % 360;
          const delta = (desiredMod - currentMod + 360) % 360;
          const fullSpins = (4 + Math.floor(Math.random() * 2)) * 360;
          return prev + fullSpins + delta;
        });
      });
    });

    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
    }

    // Esperamos que termine el giro (3.6s) + breve pausa dramática (0.45s) antes de mostrar la frase
    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      burstFnRef.current?.(52);
      setStep('result');
    }, 4100);
  };

  const sliceCount = FORTUNE_SLICES.length;
  const sliceAngle = 360 / sliceCount;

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
        className={`relative z-10 w-full max-w-md overflow-hidden rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#1f2e7a] via-[#182260] to-[#111947] p-6 sm:p-8 text-center text-white transition-transform duration-200 ny-card-pop ${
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

        {step === 'greeting' && (
          <>
            <p className="relative inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-1 text-xs sm:text-sm font-semibold tracking-widest uppercase text-amber-200">
              <span aria-hidden="true">✨</span>
              <span>Comerza te saluda</span>
              <span aria-hidden="true">✨</span>
            </p>

            <div
              className="relative mt-3 select-none font-bold leading-none ny-gold-text ny-float"
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 'clamp(5rem, 18vw, 7rem)',
                letterSpacing: '0.06em',
              }}
            >
              2027
            </div>

            <h2
              id="ny-greeting-title"
              className="relative mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
            >
              ¡Feliz Año Nuevo!
            </h2>

            <p className="relative mt-3 text-base sm:text-lg leading-relaxed text-blue-100/90">
              Gracias por construir y confiar en nosotros durante este año. Que el{' '}
              <strong className="font-semibold text-amber-300">2027</strong> llegue cargado de grandes
              proyectos, salud y éxito.
            </p>

            <div className="relative mt-6 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={spinWheel}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 px-6 py-3.5 text-base sm:text-lg font-extrabold text-[#182260] shadow-lg shadow-amber-500/30 transition transform hover:scale-[1.03] hover:brightness-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-amber-300/70"
              >
                <span aria-hidden="true">🎡</span>
                <span>Pincha aquí: ¿cómo te irá este año?</span>
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="text-sm font-medium text-blue-200/80 hover:text-white underline-offset-4 hover:underline transition focus:outline-none focus:ring-2 focus:ring-amber-300 rounded-full px-3 py-1"
              >
                Ir directo al inicio →
              </button>
            </div>
          </>
        )}

        {step === 'wheel' && (
          <div className="relative flex flex-col items-center">
            <h2
              id="ny-greeting-title"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-amber-200"
            >
              {isSpinning ? 'Girando tu suerte 2027…' : '¡Listo!'}
            </h2>

            <div className="relative mt-5 mb-2 flex items-center justify-center">
              {/* Flecha indicadora superior */}
              <div
                className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]"
                aria-hidden="true"
              >
                <svg width="34" height="30" viewBox="0 0 34 30">
                  <polygon points="17,30 2,4 32,4" fill="#fbbf24" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Ruleta SVG */}
              <div
                className="h-64 w-64 sm:h-72 sm:w-72 rounded-full border-4 border-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.45)] overflow-hidden"
                style={{
                  transform: `rotate(${wheelRotation}deg)`,
                  transition: isSpinning
                    ? 'transform 3.6s cubic-bezier(0.15, 0.85, 0.22, 1)'
                    : 'none',
                }}
              >
                <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
                  {FORTUNE_SLICES.map((slice, idx) => {
                    const start = idx * sliceAngle;
                    const end = start + sliceAngle;
                    const mid = start + sliceAngle / 2;
                    const labelPos = polarToCartesian(120, 120, 82, mid);
                    const emojiPos = polarToCartesian(120, 120, 56, mid);
                    return (
                      <g key={slice.label}>
                        <path
                          d={describeSlice(120, 120, 120, start, end)}
                          fill={slice.color}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={emojiPos.x}
                          y={emojiPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="16"
                          transform={`rotate(${mid}, ${emojiPos.x}, ${emojiPos.y})`}
                        >
                          {slice.emoji}
                        </text>
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={slice.textColor}
                          fontSize="10.5"
                          fontWeight="800"
                          transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {slice.label}
                        </text>
                      </g>
                    );
                  })}
                  {/* Centro dorado */}
                  <circle cx="120" cy="120" r="24" fill="#182260" stroke="#fbbf24" strokeWidth="4" />
                  <text
                    x="120"
                    y="121"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#fde68a"
                    fontSize="13"
                    fontWeight="800"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.06em' }}
                  >
                    2027
                  </text>
                </svg>
              </div>
            </div>

            <p className="mt-2 text-sm text-blue-100/80">
              Un par de vueltas y te contamos qué trae tu año…
            </p>
          </div>
        )}

        {step === 'result' && selectedSlice && (
          <div className="relative flex flex-col items-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/20 px-4 py-1.5 text-sm font-bold text-amber-200">
              <span aria-hidden="true">{selectedSlice.emoji}</span>
              <span>Tu 2027: {selectedSlice.label}</span>
            </div>

            <div className="mt-4 text-5xl sm:text-6xl ny-float" aria-hidden="true">
              {selectedSlice.emoji}
            </div>

            <h2
              id="ny-greeting-title"
              className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight ny-gold-text"
            >
              ¡Gran año por delante!
            </h2>

            <p className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-4 text-base sm:text-lg leading-relaxed text-white">
              “{selectedPhrase}”
            </p>

            <div className="mt-6 flex flex-col items-center gap-3 w-full">
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 px-8 py-3.5 text-base sm:text-lg font-extrabold text-[#182260] shadow-lg shadow-amber-500/30 transition transform hover:scale-105 hover:brightness-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-amber-300/70"
              >
                <span>Ir al inicio</span>
                <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                onClick={spinWheel}
                className="text-sm font-medium text-blue-200/85 hover:text-amber-200 transition focus:outline-none focus:ring-2 focus:ring-amber-300 rounded-full px-3 py-1"
              >
                🔄 Girar otra vez
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
