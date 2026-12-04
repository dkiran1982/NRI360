type Props = { size?: number; light?: boolean; withWordmark?: boolean };

export function RingIcon({ size = 30, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="38" fill="none" stroke={light ? "var(--color-mist)" : "var(--color-navy)"} strokeWidth="13" strokeDasharray="140 98.76" transform="rotate(150 50 50)" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="var(--color-saffron)" strokeWidth="13" strokeDasharray="82.76 156" transform="rotate(13 50 50)" />
    </svg>
  );
}

export function Logo({ size = 30, light = false, withWordmark = true }: Props) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <RingIcon size={size} light={light} />
      {withWordmark && (
        <span className={`font-display text-xl leading-none ${light ? "text-white" : "text-navy"}`}>
          <span className="font-bold">NRI</span>
          <span className="font-light">360</span>
        </span>
      )}
    </span>
  );
}
