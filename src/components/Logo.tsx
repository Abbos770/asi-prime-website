/** The original A.S.I PRIME logo, extracted from the official catalog (unaltered artwork). */
export function Logo({ className = '', eager = false }: { className?: string; eager?: boolean }) {
  return (
    <img
      className={`logo ${className}`}
      src="/images/brand/logo.webp"
      width={416}
      height={235}
      alt="A.S.I PRIME"
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
    />
  );
}
