import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { InstagramSection, type Media } from "./instagram-feed";

const media: Media[] = Array.from({ length: 8 }, (_, i) => ({
  id: String(i),
  caption: i === 0 ? "Kadıköy'de 2+1\neşyalı daire" : undefined,
  media_type: i === 1 ? "VIDEO" : "IMAGE",
  media_url: `https://cdn.example/${i}.jpg`,
  thumbnail_url: i === 1 ? "https://cdn.example/thumb.jpg" : undefined,
  permalink: `https://instagram.com/p/${i}`,
}));

describe("Instagram bölümü", () => {
  it("token da profil adresi de yoksa hiçbir şey göstermez", () => {
    expect(renderToStaticMarkup(<InstagramSection media={[]} profileUrl="" />)).toBe("");
  });

  it("gönderi yoksa yalnızca takip şeridini gösterir (sahte görsel yok)", () => {
    const html = renderToStaticMarkup(<InstagramSection media={[]} profileUrl="https://instagram.com/boyaustaniz" />);
    expect(html).toContain("Takip edin");
    expect(html).toContain('href="https://instagram.com/boyaustaniz"');
    expect(html).not.toContain("<img");
  });

  it("gönderileri alt metinleriyle ve video küçük resmiyle listeler", () => {
    const html = renderToStaticMarkup(<InstagramSection media={media} profileUrl="" />);
    expect(html.match(/<img/g)).toHaveLength(8);
    expect(html).toContain('alt="Kadıköy&#x27;de 2+1 eşyalı daire"');
    expect(html).toContain('src="https://cdn.example/thumb.jpg"');
    expect(html).toContain('alt="Instagram gönderisi"');
    expect(html).not.toContain("Takip edin");
  });
});
