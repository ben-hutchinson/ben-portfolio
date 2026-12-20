export interface BrandMarkProps {
  readonly className?: string;
  readonly decorative?: boolean;
}

export function BrandMark({ className, decorative = true }: BrandMarkProps) {
  return (
    <img
      className={className}
      data-testid="portfolio-os-mark"
      src={`${import.meta.env.BASE_URL}favicon.svg?v=bismuth-1`}
      width="40" height="40"
      aria-hidden={decorative || undefined}
      alt={decorative ? '' : 'Portfolio OS'}
    />
  );
}
