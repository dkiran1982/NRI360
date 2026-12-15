import Image from "next/image";

type Props = { size?: number; alt?: string };

export function Logo({ size = 56, alt = "NRI360" }: Props) {
  return (
    <Image
      src="/nri360-logo.webp"
      alt={alt}
      width={Math.round(size * 630 / 670)}
      height={size}
      className="block h-auto shrink-0 rounded-xl border-2 border-saffron/70 bg-white p-0.5 shadow-md shadow-navy/20"
    />
  );
}
