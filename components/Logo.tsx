import Image from "next/image";

type Props = { size?: number; alt?: string };

export function Logo({ size = 60, alt = "NRI360" }: Props) {
  return (
    <Image
      src="/nri360-logo.webp"
      alt={alt}
      width={Math.round(size * 630 / 670)}
      height={size}
      className="block h-auto shrink-0 rounded-xl border-2 border-saffron bg-white p-0.5 shadow-lg shadow-navy/25 ring-2 ring-saffron/40"
    />
  );
}
