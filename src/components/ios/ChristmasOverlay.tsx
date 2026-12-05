import type { CSSProperties } from 'react';

interface FlakeSpec {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
}

const SNOWFLAKES: readonly FlakeSpec[] = [
  { left: 6, size: 2.5, duration: 12, delay: -2, drift: 14, opacity: 0.48 },
  { left: 14, size: 3.5, duration: 15, delay: -8, drift: -12, opacity: 0.56 },
  { left: 23, size: 2, duration: 11, delay: -4, drift: 10, opacity: 0.42 },
  { left: 32, size: 3, duration: 14, delay: -11, drift: 18, opacity: 0.5 },
  { left: 41, size: 2.5, duration: 13, delay: -1, drift: -14, opacity: 0.44 },
  { left: 49, size: 3.5, duration: 16.5, delay: -7, drift: 12, opacity: 0.52 },
  { left: 58, size: 2, duration: 10.5, delay: -5, drift: -10, opacity: 0.4 },
  { left: 66, size: 3, duration: 14.5, delay: -10, drift: 16, opacity: 0.54 },
  { left: 74, size: 2.5, duration: 12.5, delay: -3, drift: -14, opacity: 0.46 },
  { left: 82, size: 3.5, duration: 15.5, delay: -9, drift: 12, opacity: 0.52 },
  { left: 90, size: 2, duration: 11.5, delay: -6, drift: -8, opacity: 0.42 },
  { left: 95, size: 3, duration: 13.5, delay: -12, drift: -16, opacity: 0.48 },
  { left: 20, size: 2, duration: 16, delay: -13, drift: 10, opacity: 0.36 },
  { left: 62, size: 2.5, duration: 15, delay: -4, drift: -12, opacity: 0.4 },
];

interface LightBulbSpec {
  cx: number;
  cy: number;
  r: number;
  color: string;
  duration: string;
  delay: string;
}

const FAIRY_LIGHTS: readonly LightBulbSpec[] = [
  { cx: 28, cy: 13, r: 2.5, color: '#FFD166', duration: '3.1s', delay: '0s' },
  { cx: 86, cy: 15, r: 2.3, color: '#FF453A', duration: '2.7s', delay: '0.6s' },
  { cx: 145, cy: 10, r: 2.4, color: '#30D158', duration: '3.5s', delay: '1.2s' },
  { cx: 206, cy: 14, r: 2.5, color: '#FFD166', duration: '2.9s', delay: '0.3s' },
  { cx: 266, cy: 12, r: 2.3, color: '#FF453A', duration: '3.3s', delay: '1.0s' },
  { cx: 322, cy: 11, r: 2.4, color: '#30D158', duration: '2.8s', delay: '1.5s' },
];

/**
 * Capa visual ultraligera de Navidad Cálida:
 * - Guirnalda fina con 6 micro-luces cálidas en el borde superior.
 * - 14 micro-copos de nieve en CSS puro (0% JS por frame, pointer-events: none).
 */
export function ChristmasBackdrop() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed right-0 left-0 z-10 w-full opacity-95"
        style={{
          top: 'var(--safe-area-inset-top, env(safe-area-inset-top, 0px))',
          height: '28px',
        }}
        viewBox="0 0 350 32"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 9 Q 58 20, 117 11 T 234 13 T 350 9"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="0.9"
        />
        {FAIRY_LIGHTS.map((bulb, idx) => {
          const style = {
            '--twinkle-dur': bulb.duration,
            '--twinkle-del': bulb.delay,
          } as CSSProperties;
          return (
            <g key={idx} className="christmas-twinkle" style={style}>
              <circle
                cx={bulb.cx}
                cy={bulb.cy}
                r={bulb.r * 2.25}
                fill={bulb.color}
                fillOpacity="0.2"
              />
              <circle cx={bulb.cx} cy={bulb.cy} r={bulb.r} fill={bulb.color} />
            </g>
          );
        })}
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
      >
        {SNOWFLAKES.map((flake, idx) => {
          const style = {
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            '--flake-drift': `${flake.drift}px`,
            '--flake-op': String(flake.opacity),
          } as CSSProperties;
          return <span key={idx} className="christmas-flake" style={style} />;
        })}
      </div>
    </>
  );
}

/** Gorrito minimalista posado sobre la "C" de CuantoVE */
export function SantaHatMark() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -top-[10px] -left-[5px] h-[18px] w-[20px]"
      viewBox="0 0 28 24"
      fill="none"
    >
      <path
        d="M4 17 C6 7, 15 3, 23 9 C19 10, 17 13, 18 17 Z"
        fill="#E53935"
      />
      <rect x="2" y="15.5" width="17" height="4.2" rx="2.1" fill="#FFFFFF" />
      <circle cx="23.5" cy="9.5" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}
