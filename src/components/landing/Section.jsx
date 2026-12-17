import Container from './Container';

export default function Section({
  id,
  eyebrow,
  title,
  subtitle,
  align = 'left',
  narrow = false,
  className = '',
  children,
}) {
  const isCentered = align === 'center';

  return (
    <section id={id} className={`py-12 md:py-20 lg:py-24 ${className}`}>
      <Container narrow={narrow}>
        {(eyebrow || title || subtitle) && (
          <header className={`mb-8 ${isCentered ? 'text-center' : 'text-left'}`}>
            {eyebrow && (
              <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-accent">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="mt-2 font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-text md:text-[36px]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p
                className={`mt-3 text-[16px] leading-[1.6] text-text-muted md:text-[18px] ${
                  isCentered ? 'mx-auto max-w-[640px]' : 'max-w-[640px]'
                }`}
              >
                {subtitle}
              </p>
            )}
          </header>
        )}
        {children}
      </Container>
    </section>
  );
}
