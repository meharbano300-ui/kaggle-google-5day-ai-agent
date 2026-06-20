import { useMemo } from "react";
// Vibrant floating bubbles that remain clearly visible behind light content.
// Jewel-tone palette · solid centers · glossy highlights · colored glow rings.
export function BackgroundBubbles() {
    const bubbles = useMemo(() => {
        const palette = [
            { center: "oklch(58% 0.22 295)", edge: "oklch(75% 0.12 295 / 0.40)", glow: "oklch(58% 0.22 295 / 0.35)" }, // violet
            { center: "oklch(62% 0.20 350)", edge: "oklch(78% 0.10 350 / 0.40)", glow: "oklch(62% 0.20 350 / 0.32)" }, // rose
            { center: "oklch(65% 0.18 195)", edge: "oklch(80% 0.10 195 / 0.40)", glow: "oklch(65% 0.18 195 / 0.32)" }, // teal
            { center: "oklch(60% 0.16 145)", edge: "oklch(76% 0.09 145 / 0.40)", glow: "oklch(60% 0.16 145 / 0.30)" }, // emerald
            { center: "oklch(68% 0.16 85)", edge: "oklch(82% 0.09 85  / 0.40)", glow: "oklch(68% 0.16 85  / 0.30)" }, // amber
            { center: "oklch(55% 0.20 265)", edge: "oklch(72% 0.11 265 / 0.40)", glow: "oklch(55% 0.20 265 / 0.35)" }, // indigo
        ];
        return Array.from({ length: 16 }).map((_, i) => {
            const size = 90 + ((i * 53) % 180); // 90–270px
            const left = (i * 47) % 105 - 2.5;
            const delay = (i * 2.7) % 18;
            const duration = 18 + ((i * 5) % 16); // 18–34s
            const sway = 30 + ((i * 17) % 50);
            const color = palette[i % palette.length];
            return { id: i, size, left, delay, duration, sway, color };
        });
    }, []);
    return (<div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{
            background: "linear-gradient(170deg, #fdf8f0 0%, #f7f4ff 50%, #eef2ff 100%)",
        }}>
      {/* Warm top-left + cool bottom-right ambient orbs */}
      <div className="absolute -top-[20%] -left-[10%] w-[60vw] h-[60vw] rounded-full" style={{
            background: "radial-gradient(circle, oklch(78% 0.12 80 / 0.28) 0%, transparent 65%)",
        }}/>
      <div className="absolute -bottom-[15%] -right-[10%] w-[55vw] h-[55vw] rounded-full" style={{
            background: "radial-gradient(circle, oklch(65% 0.14 300 / 0.22) 0%, transparent 65%)",
        }}/>

      {bubbles.map((b) => (<span key={b.id} className="absolute rounded-full animate-bubble-float" style={{
                width: `${b.size}px`,
                height: `${b.size}px`,
                left: `${b.left}%`,
                bottom: `-${b.size}px`,
                animationDelay: `${b.delay}s`,
                animationDuration: `${b.duration}s`,
                ["--sway-x"]: `${b.sway}px`,
                background: `radial-gradient(circle at 30% 25%, ${b.color.center}, ${b.color.edge} 72%)`,
                boxShadow: `
              0 0 ${b.size * 0.25}px ${b.size * 0.08}px ${b.color.glow},
              inset -6px -6px 16px rgba(0,0,0,0.06),
              inset 2px 2px 8px rgba(255,255,255,0.35)
            `,
                border: "2px solid rgba(255,255,255,0.55)",
            }}>
          {/* Sharp glossy specular highlight */}
          <span className="absolute rounded-full" style={{
                width: `${b.size * 0.28}px`,
                height: `${b.size * 0.16}px`,
                top: `${b.size * 0.14}px`,
                left: `${b.size * 0.16}px`,
                background: "linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.25))",
                filter: "blur(1.5px)",
                transform: "rotate(-22deg)",
            }}/>
          {/* Tiny bright pin-light */}
          <span className="absolute rounded-full bg-white/90" style={{
                width: `${b.size * 0.06}px`,
                height: `${b.size * 0.04}px`,
                top: `${b.size * 0.18}px`,
                left: `${b.size * 0.24}px`,
                filter: "blur(0.5px)",
                transform: "rotate(-22deg)",
            }}/>
        </span>))}

      {/* Floating sparkle dust */}
      {Array.from({ length: 18 }).map((_, i) => {
            const size = 3 + (i % 3) * 2; // 3, 5, 7 px
            return (<span key={`d_${i}`} className="absolute rounded-full animate-bubble-float" style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${(i * 23) % 100}%`,
                    bottom: "-20px",
                    animationDelay: `${(i * 2.9) % 16}s`,
                    animationDuration: `${12 + ((i * 3) % 16)}s`,
                    ["--sway-x"]: `${15 + (i % 20)}px`,
                    background: i % 2 === 0 ? "rgba(255,255,255,0.9)" : "rgba(255,245,200,0.85)",
                    boxShadow: i % 2 === 0
                        ? "0 0 8px 2px rgba(255,255,255,0.6)"
                        : "0 0 8px 2px rgba(255,220,120,0.5)",
                }}/>);
        })}
    </div>);
}
