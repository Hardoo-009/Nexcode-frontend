import Container from './Container';

export default function Section({
  id,
  title,
  subtitle,
  align = 'left',
  narrow = false,
  className = '',
  children,
}) {
  const isCentered = align === 'center';

  return (
    <section
      id={id}
      className={`border-t border-[var(--lp-border)] py-16 sm:py-20 lg:py-24 ${className}`}
    >
      <Container narrow={narrow}>
        {(title || subtitle) && (
          <header
            className={`mb-10 sm:mb-12 ${isCentered ? 'text-center' : 'text-left'}`}
          >
            {title && (
              <h2 className="font-display text-[28px] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--lp-text)] sm:text-[36px] lg:text-[40px]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p
                className={`mt-3.5 text-[16px] leading-[1.6] text-[var(--lp-text-muted)] sm:text-[17px] ${
                  isCentered ? 'mx-auto max-w-[600px]' : 'max-w-[600px]'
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
