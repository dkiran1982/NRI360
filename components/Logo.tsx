import Image from "next/image";

type Props = { size?: number; alt?: string };

export function Logo({ size = 46, alt = "NRI360" }: Props) {
  return (
    <Image
      src="/nri360-logo.webp"
      alt={alt}
      width={Math.round((size * 630) / 670)}
      height={size}
      className="block h-auto shrink-0 rounded-[0.65rem] bg-white object-cover shadow-[0_8px_24px_-12px_rgb(0_0_0/55%)] ring-1 ring-white/25"
    />
  );
}
