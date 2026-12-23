import { useRef, useState } from 'react';

const GLOW_VAR_MAP = {
  sand: 'var(--lp-glow-sand)',
  amber: 'var(--lp-glow-amber)',
  sage: 'var(--lp-glow-sage)',
  emerald: 'var(--lp-glow-emerald)',
};

export default function SpotlightCard({
  children,
  className = '',
  cornerGlow,
  as: Component = 'article',
}) {
  const cardRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0, visible: false });

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true,
    });
  };

  const handlePointerLeave = () => {
    setPos((prev) => ({ ...prev, visible: false }));
  };

  const cornerColor = cornerGlow ? GLOW_VAR_MAP[cornerGlow] : null;

  return (
    <Component
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`lp-card group relative overflow-hidden rounded-[14px] ${className}`}
    >
      {cornerColor && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background: `radial-gradient(360px circle at 92% 6%, ${cornerColor}, transparent 70%)`,
          }}
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300 motion-reduce:hidden"
        style={{
          opacity: pos.visible ? 1 : 0,
          background: `radial-gradient(460px circle at ${pos.x}px ${pos.y}px, var(--lp-spotlight), transparent 65%)`,
        }}
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </Component>
  );
}
