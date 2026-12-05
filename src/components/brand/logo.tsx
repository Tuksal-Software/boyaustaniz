import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/brand/logo-yatay.png";
import logoDark from "../../../public/brand/logo-yatay-koyu.png";
import logoStack from "../../../public/brand/logo-iki-satir-beyaz.png";

type Props = {
  variant?: "light" | "dark" | "stack-white";
  className?: string;
  /** Ekranın üstündeki logo: tembel yükleme kapalı (LCP öğesi olmadığı için önyükleme yok) */
  priority?: boolean;
  /** Görüntüleme yüksekliği (px). Genişlik orana göre hesaplanır. */
  height?: number;
  href?: string | null;
};

export function Logo({ variant = "light", className, priority, height = 32, href = "/" }: Props) {
  const src = variant === "dark" ? logoDark : variant === "stack-white" ? logoStack : logo;
  const width = Math.round((src.width / src.height) * height);
  const img = (
    <Image
      src={src}
      alt="Boya Ustanız"
      width={width}
      height={height}
      // Sabit boyutlu: `sizes` verilmez, Next 1x/2x üretir (16 genişlikli gereksiz srcset yerine)
      loading={priority ? "eager" : undefined}
      className="block h-auto max-w-full"
      style={{ width, height: "auto" }}
    />
  );
  if (!href) return <span className={className}>{img}</span>;
  return (
    <Link href={href} className={className} aria-label="Boya Ustanız ana sayfa">
      {img}
    </Link>
  );
}
