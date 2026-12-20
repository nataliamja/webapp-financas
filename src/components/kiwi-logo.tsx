import { useId } from "react";

/** Logo do Kiwi: fatia de kiwi sobre um quadrado escuro arredondado. */
export function KiwiLogo({ size = 36, withTile = true }: { size?: number; withTile?: boolean }) {
  const id = useId();
  const seeds = Array.from({ length: 12 }, (_, i) => i * 30);
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label="Kiwi" role="img">
      <defs>
        <radialGradient id={`${id}-flesh`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f6f78a" />
          <stop offset="35%" stopColor="#dff06a" />
          <stop offset="100%" stopColor="#9ad93a" />
        </radialGradient>
      </defs>
      {withTile && <rect width="100" height="100" rx="24" fill="#222224" />}
      <circle cx="50" cy="50" r="28" fill={`url(#${id}-flesh)`} />
      {rays.map((a) => (
        <line
          key={a}
          x1="50"
          y1="50"
          x2="50"
          y2={a % 45 === 0 ? 27 : 33}
          stroke="#fbfba6"
          strokeWidth="0.9"
          strokeLinecap="round"
          transform={`rotate(${a} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="7" fill="#fbfb9a" />
      {seeds.map((a) => (
        <path
          key={a}
          d="M50 28.5c1.6 0 2.6 1.6 2.6 3.2 0 1.9-1.4 3.4-2.6 4.6-1.2-1.2-2.6-2.7-2.6-4.6 0-1.6 1-3.2 2.6-3.2z"
          fill="#1d1d1f"
          transform={`rotate(${a + 15} 50 50)`}
        />
      ))}
    </svg>
  );
}
