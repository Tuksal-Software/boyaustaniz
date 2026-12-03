import { cacheLife } from "next/cache";
import { Section, SectionHeading } from "@/components/ui/section";
import { IconInstagram } from "@/components/icons";
import { site } from "@/config/site";

export type Media = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  permalink: string;
};

async function getMedia(token: string): Promise<Media[]> {
  "use cache";
  cacheLife("hours");
  try {
    const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=8&access_token=${encodeURIComponent(token)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Media[] };
    return (json.data ?? []).slice(0, 8);
  } catch {
    return [];
  }
}

/**
 * Instagram akışı — INSTAGRAM_ACCESS_TOKEN tanımlıysa son 8 gönderiyi gösterir.
 * Token yoksa ya da API yanıt vermezse sahte içerik gösterilmez: profil adresi varsa
 * yalnızca "takip edin" şeridi, o da yoksa hiçbir şey görünmez.
 */
export async function InstagramFeed() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const media = token ? await getMedia(token) : [];
  return <InstagramSection media={media} profileUrl={site.social.instagram} />;
}

export function InstagramSection({ media, profileUrl }: { media: Media[]; profileUrl: string }) {
  if (!media.length && !profileUrl) return null;

  if (!media.length) {
    return (
      <section aria-labelledby="ig-title" className="bg-white">
        <div className="container-x flex flex-col items-start justify-between gap-5 border-y border-ink/10 py-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="grid size-12 flex-none place-items-center rounded-xl bg-ink text-white">
              <IconInstagram size={24} />
            </span>
            <div>
              <h2 id="ig-title" className="text-[1.25rem] leading-tight font-semibold tracking-tight">
                Sahadan güncel işler Instagram&apos;da.
              </h2>
              <p className="mt-1 text-[0.9375rem] text-ink-60">Öncesi, sonrası ve koruma düzeni; her işten birkaç kare.</p>
            </div>
          </div>
          <a href={profileUrl} target="_blank" rel="noopener" data-placement="instagram" className="btn btn-ghost btn-sm">
            <IconInstagram size={18} /> Takip edin<span className="sr-only"> (yeni sekmede açılır)</span>
          </a>
        </div>
      </section>
    );
  }

  return (
    <Section tone="white" labelledBy="ig-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading id="ig-title" eyebrow="Sahadan" title="Son işlerimiz." lede="Instagram'da paylaştığımız güncel işler." />
          {profileUrl ? (
            <a href={profileUrl} target="_blank" rel="noopener" data-placement="instagram" className="btn btn-ghost btn-sm self-start">
              <IconInstagram size={18} /> Takip edin<span className="sr-only"> (yeni sekmede açılır)</span>
            </a>
          ) : null}
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {media.map((m) => (
            <li key={m.id}>
              <a href={m.permalink} target="_blank" rel="noopener" className="group block overflow-hidden rounded-xl bg-paper-2">
                {/* Instagram CDN görselleri imzalı ve süreli olduğundan optimize edilmeden, tembel yüklenir */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.media_type === "VIDEO" ? (m.thumbnail_url ?? m.media_url) : m.media_url}
                  alt={m.caption?.replace(/\s+/g, " ").slice(0, 120) || "Instagram gönderisi"}
                  loading="lazy"
                  decoding="async"
                  width={400}
                  height={400}
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
