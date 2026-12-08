import Image from "next/image";

type Props = { size?: number; alt?: string };

export function Logo({ size = 48, alt = "NRI360" }: Props) {
  return (
    <Image
      src="/nri360-logo.webp"
      alt={alt}
      width={Math.round(size * 630 / 670)}
      height={size}
      className="block shrink-0 rounded-sm bg-white"
    />
  );
}
