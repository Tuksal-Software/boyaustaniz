"use client";

import NextImage from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { PaletteSummary } from "@/content/colors-summary";
import { ColorPicker, shortSetLabel } from "@/components/palette/color-picker";
import { IconArrowRight, IconCamera, IconDownload, IconImage, IconShare, IconWhatsApp } from "@/components/icons";
import { site, whatsappHref } from "@/config/site";
import { track } from "@/lib/track";
import { isPaletteSetId, type PickedColor } from "@/lib/palette";
import {
  analyze,
  geodesicSplit,
  growRegion,
  hexToRgbTuple,
  layerAlpha,
  luminance,
  referenceLuminance,
  referenceLuminanceFromAlpha,
  removeAt,
  render,
  type Analysis,
  type Seed,
} from "@/lib/wall-paint";

// ---------------------------------------------------------------------------
// Örnek oda: fotoğraf ve duvarların hazır (elle ayıklanmış) kapsama haritası.
// Duvar seçimi önceden yapıldığı için kullanıcı yalnızca renge dokunur.

export const SAMPLE_ROOM = {
  src: "/visualizer/ornek-oda.jpg",
  mask: "/visualizer/ornek-oda-duvar.png",
  width: 1400,
  height: 935,
} as const;

/** Kendi fotoğrafında ilk dokunuşta kullanılacak renk (henüz renk seçilmediyse) */
const DEFAULT_COLOR: PickedColor = { name: "Kaktüs 60", hex: "82A686", family: "Yeşil", set: "filli-ic" };

/** Bölge büyütme payı (önceki sürümün varsayılanı; geniş fotoğraf denemesiyle ayarlandı) */
const TOLERANCE = 0.5;

const HINTS = {
  start: "Boyamak istediğiniz duvara dokunun.",
  painted: "Duvar boyandı. Taşan yere dokunun, çıkarılsın; eksik yere dokunun, eklensin. Vazgeçerseniz aynı yere tekrar dokunun.",
  added: "Eklendi.",
  removed: "Taşan yer çıkarıldı; sınır en yakın köşeye oturtuldu.",
  removedWall: "Boya kaldırıldı. Boyamak istediğiniz duvara dokunun.",
  none: "Burada belirgin bir duvar bulunamadı. Duvarın geniş, düz bir yerine dokunun.",
  reset: "Boya kaldırıldı. Boyamak istediğiniz duvara dokunun.",
} as const;

type Photo = {
  w: number;
  h: number;
  orig: ImageData;
  /** Gölgeleme için parlaklık haritası */
  Y: Float32Array;
  /** Yalnızca kendi fotoğrafında: dokunuşla duvar bulmak için analiz */
  an: Analysis | null;
};

/** Boyanacak alan: örnek odada sabit, kendi fotoğrafında dokunuşlarla oluşur */
type Coverage = { alpha: Uint8Array; yRef: number } | null;

/** Dokunuşlar ve boyalı alan (0/1). Her dokunuş yalnızca kendi çevresini değiştirir; öncekiler korunur. */
type Selection = { seeds: Seed[]; labels: Uint8Array | null };

const EMPTY_SELECTION: Selection = { seeds: [], labels: null };

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));

function loadImage(src: string): Promise<HTMLImageElement> {
  const im = new Image();
  im.decoding = "async";
  im.src = src;
  return im.decode().then(() => im);
}

/** Kaynağı en uzun kenarı `maxEdge` olacak şekilde küçültüp piksellerini okur */
function rasterize(source: CanvasImageSource, w: number, h: number): ImageData {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

function fitSize(width: number, height: number) {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const maxEdge = coarse ? 1100 : 1400;
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { w: Math.max(1, Math.round(width * scale)), h: Math.max(1, Math.round(height * scale)) };
}

// ---------------------------------------------------------------------------

export function WallVisualizer({ summaries }: { summaries: PaletteSummary[] }) {
  const uid = useId();
  const [mode, setMode] = useState<"sample" | "photo">("sample");
  const [busy, setBusy] = useState(true);
  /** Fotoğraf değişince artar: çizim, tuval boyutu işlendikten sonra (effect içinde) yapılır */
  const [frame, setFrame] = useState(0);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: SAMPLE_ROOM.width, h: SAMPLE_ROOM.height });
  const [color, setColor] = useState<PickedColor | null>(null);
  const [selection, setSelection] = useState<Selection>(EMPTY_SELECTION);
  const [canShare, setCanShare] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<Photo | null>(null);
  const coverageRef = useRef<Coverage>(null);
  const sampleRef = useRef<{ photo: Photo; coverage: Coverage } | null>(null);
  const samplePromiseRef = useRef<Promise<{ photo: Photo; coverage: Coverage }> | null>(null);
  const outRef = useRef<ImageData | null>(null);
  const downRef = useRef<{ cx: number; cy: number; t: number } | null>(null);
  const loadIdRef = useRef(0);

  // ---------------------------------------------------------------------------
  // Çizim: renk değişince yalnızca boyama yeniden yapılır (kapsama önbellekte)

  // Not: tuvalin width/height özniteliği her yazıldığında içeriği silinir; bu yüzden boyut
  // değiştiren işlemler doğrudan çizmez, `frame`i artırır ve çizim işleme sonrasında yapılır.
  const paint = useCallback((c: PickedColor | null) => {
    const photo = photoRef.current;
    const canvas = canvasRef.current;
    if (!photo || !canvas || canvas.width !== photo.w || canvas.height !== photo.h) return;
    let out = outRef.current;
    if (!out || out.width !== photo.w || out.height !== photo.h) {
      out = new ImageData(photo.w, photo.h);
      outRef.current = out;
    }
    const cov = coverageRef.current;
    if (c && cov) {
      render(photo.orig.data, photo.Y, [{ alpha: cov.alpha, rgb: hexToRgbTuple(c.hex), yRef: cov.yRef }], out.data);
    } else {
      out.data.set(photo.orig.data);
    }
    canvas.getContext("2d")!.putImageData(out, 0, 0);
    // İlk çizime kadar altındaki örnek oda görseli görünür; sonra tuval yumuşakça belirir
    canvas.dataset.drawn = "";
  }, []);

  // Tarayıcı ekrana basmadan önce çizilir: fotoğraf değişirken tuval bir kare bile boş görünmez
  const colorRef = useRef(color);
  useLayoutEffect(() => {
    colorRef.current = color;
    paint(color);
  }, [color, frame, dims, paint]);

  // ---------------------------------------------------------------------------
  // Örnek oda

  /** Örnek odanın piksel verisi ve duvar haritası (bir kez hazırlanır, önbellekte kalır) */
  const prepareSample = useCallback(() => {
    samplePromiseRef.current ??= (async () => {
      const [im, mask] = await Promise.all([loadImage(SAMPLE_ROOM.src), loadImage(SAMPLE_ROOM.mask)]);
      const { w, h } = fitSize(im.naturalWidth, im.naturalHeight);
      const orig = rasterize(im, w, h);
      const m = rasterize(mask, w, h).data;
      const alpha = new Uint8Array(w * h);
      for (let i = 0, j = 0; i < alpha.length; i++, j += 4) alpha[i] = m[j];
      const Y = luminance(orig.data, w, h);
      const s = { photo: { w, h, orig, Y, an: null }, coverage: { alpha, yRef: referenceLuminanceFromAlpha(alpha, Y) } };
      sampleRef.current = s;
      return s;
    })().catch((e: unknown) => {
      samplePromiseRef.current = null;
      throw e;
    });
    return samplePromiseRef.current;
  }, []);

  const showSample = useCallback(async () => {
    const id = ++loadIdRef.current;
    setError("");
    setHint("");
    setSelection(EMPTY_SELECTION);
    if (!sampleRef.current && !colorRef.current) {
      // Renk seçilene kadar yalnızca fotoğraf görünür; piksel hazırlığı ilk renkte yapılır (sayfa açılışı hafif kalsın)
      photoRef.current = null;
      coverageRef.current = null;
      setMode("sample");
      setBusy(false);
      return;
    }
    if (!sampleRef.current) {
      setBusy(true);
      try {
        await prepareSample();
      } catch {
        if (id === loadIdRef.current) {
          setBusy(false);
          setError("Örnek oda yüklenemedi. Sayfayı yenileyip tekrar deneyin.");
        }
        return;
      }
    }
    if (id !== loadIdRef.current) return;
    const s = sampleRef.current!;
    photoRef.current = s.photo;
    coverageRef.current = s.coverage;
    setDims({ w: s.photo.w, h: s.photo.h });
    setMode("sample");
    setBusy(false);
    setFrame((f) => f + 1);
  }, [prepareSample]);

  // Örnek odada ilk renk seçilince piksel verisini hazırla ve boya
  useEffect(() => {
    if (mode === "sample" && color && !photoRef.current) void showSample();
  }, [mode, color, showSample]);

  // Başlangıç: örnek oda, adres çubuğundaki renk (?set=ral-klasik&hex=F7F9EF&ad=…) ve paylaşım desteği
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const set = p.get("set") ?? "";
    const hex = (p.get("hex") ?? "").replace("#", "").toUpperCase();
    const ids = summaries.map((s) => s.id);
    if (isPaletteSetId(set, ids) && /^[0-9A-F]{6}$/.test(hex)) {
      // Dış kaynaktan (adres çubuğu) gelen tek seferlik başlangıç değeri
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setColor({ set, hex, name: p.get("ad") ?? `#${hex}`, family: p.get("aile") ?? "" });
    }
    try {
      const probe = new File([new Uint8Array(1)], "x.jpg", { type: "image/jpeg" });
      setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
    } catch {
      setCanShare(false);
    }
    void showSample();
    // Etkileşime hazır (test ve ölçüm için; durum değil, yalnız DOM işareti)
    rootRef.current?.setAttribute("data-ready", "");
    // Örnek odanın dosyalarını boşta önden indir (yalnız ağ; piksel işi ilk renkte yapılır)
    const warm = () => {
      for (const src of [SAMPLE_ROOM.src, SAMPLE_ROOM.mask]) new Image().src = src;
    };
    if ("requestIdleCallback" in window) {
      const h = requestIdleCallback(warm, { timeout: 4000 });
      return () => cancelIdleCallback(h);
    }
    const t = setTimeout(warm, 1500);
    return () => clearTimeout(t);
  }, [summaries, showSample]);

  // ---------------------------------------------------------------------------
  // Kendi fotoğrafı

  const openFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name)) {
        setError("Bu dosya bir fotoğraf değil. JPG ya da PNG seçin.");
        return;
      }
      const id = ++loadIdRef.current;
      setError("");
      setBusy(true);
      await nextFrame();
      try {
        let bmp: ImageBitmap | HTMLImageElement;
        try {
          bmp = await createImageBitmap(file);
        } catch {
          const url = URL.createObjectURL(file);
          try {
            bmp = await loadImage(url);
          } finally {
            URL.revokeObjectURL(url);
          }
        }
        const { w, h } = fitSize(bmp.width, bmp.height);
        const orig = rasterize(bmp, w, h);
        const an = analyze(orig.data, w, h);
        if (id !== loadIdRef.current) return;
        photoRef.current = { w, h, orig, Y: an.Y, an };
        coverageRef.current = null;
        setSelection(EMPTY_SELECTION);
        setDims({ w, h });
        setMode("photo");
        setHint(HINTS.start);
        setColor((c) => c ?? DEFAULT_COLOR);
        setBusy(false);
        setFrame((f) => f + 1);
        track("visualizer_photo", { source: "upload" });
        // Fotoğraf açılınca sahneyi görünür alana getir (mobilde sahne ekranın üstünde kalmış olabilir)
        requestAnimationFrame(() => {
          const el = rootRef.current;
          if (!el) return;
          const top = el.getBoundingClientRect().top;
          const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) * 16 || 64;
          if (top < header || top > window.innerHeight * 0.3) {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
          }
        });
      } catch {
        if (id !== loadIdRef.current) return;
        setBusy(false);
        // Bu yükleme, yarıda kalan örnek oda hazırlığını geçersiz kılmış olabilir: ekranda hiç fotoğraf
        // yoksa örnek odayı yeniden göster (yoksa seçili renk örnek odaya uygulanmadan kalır)
        if (!photoRef.current) void showSample();
        setError("Fotoğraf açılamadı. Telefonunuzun kamera ayarında biçim olarak JPG seçip tekrar deneyin.");
      }
    },
    [showSample],
  );

  // Seçim değişince kapsamayı yeniden hesapla ve çiz
  const applySelection = (next: Selection) => {
    const photo = photoRef.current;
    if (!photo) return;
    // Boyalı yer kalmadıysa "Baştan başla" gizlensin
    if (next.labels && !next.labels.includes(1)) next = { ...next, labels: null };
    setSelection(next);
    coverageRef.current = next.labels
      ? { alpha: layerAlpha(next.labels, photo.w, photo.h, 1), yRef: referenceLuminance(next.labels, photo.Y, 1) }
      : null;
    paint(colorRef.current);
  };

  /**
   * Boş yere dokunmak boyar; boyanmış yere dokunmak orayı çıkarır (sınır en belirgin kenara oturur).
   * Düzeltmeler birbirini bozmasın diye işlemler yereldir: çıkarma yalnızca boyalı alanı küçültür,
   * ekleme de daha önce çıkarılan yerlere (o dokunuşlara daha yakın kısımlara) taşmaz.
   */
  const tap = async (x: number, y: number) => {
    const photo = photoRef.current;
    if (!photo?.an) return;
    const an = photo.an;
    const s = selection;
    const at = Math.round(y) * photo.w + Math.round(x);
    const includes = s.seeds.filter((v) => v.include);
    const excludes = s.seeds.filter((v) => !v.include);
    setBusy(true);
    await nextFrame();
    try {
      if (s.labels && s.labels[at]) {
        const seed = { x, y, include: false };
        const { labels, whole } = removeAt(an, s.labels, includes, seed);
        if (whole) {
          // Duvarın tamamı çıkarıldı: içindeki boyama dokunuşları geçersiz; hariç dokunuşu da tutulmaz ki
          // aynı duvar sonradan yeniden boyanabilsin (yarım kalmasın)
          const idx = (v: Seed) => Math.round(v.y) * photo.w + Math.round(v.x);
          applySelection({ seeds: s.seeds.filter((v) => !(v.include && whole[idx(v)])), labels });
          setHint(HINTS.removedWall);
        } else {
          applySelection({ seeds: [...s.seeds, seed], labels });
          setHint(HINTS.removed);
        }
        track("visualizer_select", { tool: "exclude", whole: !!whole });
        return;
      }
      const seed = { x, y, include: true };
      const grown = growRegion(an, x, y, { tolerance: TOLERANCE });
      const add = excludes.length ? geodesicSplit(an, grown, [seed, ...excludes]) : grown;
      const labels = s.labels ? s.labels.slice() : new Uint8Array(add.length);
      let added = 0;
      for (let i = 0; i < add.length; i++) {
        if (add[i] && !labels[i]) {
          labels[i] = 1;
          added++;
        }
      }
      if (added < photo.w * photo.h * 0.002) {
        setHint(HINTS.none);
        return;
      }
      applySelection({ seeds: [...s.seeds, seed], labels });
      setHint(includes.length ? HINTS.added : HINTS.painted);
      track("visualizer_select", { tool: "include", n: includes.length + 1 });
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    applySelection(EMPTY_SELECTION);
    setHint(HINTS.reset);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== "photo" || busy) return;
    downRef.current = { cx: e.clientX, cy: e.clientY, t: e.timeStamp };
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const down = downRef.current;
    downRef.current = null;
    const photo = photoRef.current;
    if (!down || !photo || mode !== "photo") return;
    // Kaydırma ya da uzun basma dokunuş sayılmaz
    if (Math.hypot(e.clientX - down.cx, e.clientY - down.cy) > 10 || e.timeStamp - down.t > 900) return;
    const rect = e.currentTarget.getBoundingClientRect();
    void tap(((e.clientX - rect.left) / rect.width) * photo.w, ((e.clientY - rect.top) / rect.height) * photo.h);
  };

  const pickColor = (c: PickedColor) => {
    setColor(c);
    track("visualizer_select", { tool: "color", mode, hex: c.hex });
  };

  // ---------------------------------------------------------------------------
  // Dışa aktarma

  const colorLine = (c: PickedColor) => {
    const sm = summaries.find((s) => s.id === c.set);
    const brand = sm ? `${sm.brand}${sm.brand === "RAL" ? "" : ` ${sm.scope.toLocaleLowerCase("tr-TR")}`}` : "";
    const name = c.name.startsWith("RAL") ? c.name : `${brand} · ${c.name}`;
    return `${name} (#${c.hex})`;
  };

  const waText = (c: PickedColor) =>
    `Merhaba, sitenizdeki “Odanızda deneyin” aracında şu rengi beğendim:\n• ${colorLine(c)}\n${
      mode === "photo" ? "Odamın görselini de ekliyorum. " : ""
    }Bu renkle boya için fiyat almak istiyorum.`;

  const buildExport = async (c: PickedColor): Promise<Blob | null> => {
    const photo = photoRef.current;
    const src = canvasRef.current;
    if (!photo || !src) return null;
    const { w, h } = photo;
    const band = Math.round(Math.max(96, w * 0.1));
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h + band;
    const ctx = out.getContext("2d")!;
    ctx.drawImage(src, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, h, w, band);
    ctx.fillStyle = "#FFC93C";
    ctx.fillRect(0, h, w, Math.max(4, Math.round(band * 0.06)));
    const font = getComputedStyle(document.body).fontFamily;
    const pad = Math.round(band * 0.28);
    const sw = Math.round(band * 0.42);
    const top = h + Math.round((band - sw) / 2) + Math.round(band * 0.03);
    const textW = w * 0.62 - pad - sw;
    ctx.fillStyle = `#${c.hex}`;
    ctx.fillRect(pad, top, sw, sw);
    ctx.strokeStyle = "rgba(15,27,61,.15)";
    ctx.lineWidth = 1;
    ctx.strokeRect(pad + 0.5, top + 0.5, sw - 1, sw - 1);
    ctx.fillStyle = "#0F1B3D";
    ctx.font = `600 ${Math.round(band * 0.16)}px ${font}`;
    ctx.fillText(c.name, pad + sw + band * 0.12, top + sw * 0.45, textW);
    ctx.font = `500 ${Math.round(band * 0.13)}px ${font}`;
    ctx.fillStyle = "#555F7C";
    const sm = summaries.find((v) => v.id === c.set);
    ctx.fillText(`${sm ? shortSetLabel(sm) : ""} · #${c.hex}`, pad + sw + band * 0.12, top + sw * 0.95, textW);
    ctx.textAlign = "right";
    ctx.fillStyle = "#0F1B3D";
    ctx.font = `700 ${Math.round(band * 0.19)}px ${font}`;
    ctx.fillText("boyaustaniz.com", w - pad, top + sw * 0.45);
    ctx.font = `500 ${Math.round(band * 0.13)}px ${font}`;
    ctx.fillStyle = "#555F7C";
    ctx.fillText(`Renk denemesi · ${site.phone.display}`, w - pad, top + sw * 0.95);
    return new Promise((resolve) => out.toBlob(resolve, "image/jpeg", 0.9));
  };

  const download = async (c: PickedColor) => {
    const blob = await buildExport(c);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "boya-ustaniz-renk-denemesi.jpg";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    track("visualizer_download", { mode });
  };

  const share = async (c: PickedColor) => {
    const blob = await buildExport(c);
    if (!blob) return;
    const file = new File([blob], "boya-ustaniz-renk-denemesi.jpg", { type: "image/jpeg" });
    try {
      await navigator.share({ files: [file], text: waText(c) });
      track("visualizer_share", { mode });
    } catch {
      /* kullanıcı vazgeçti */
    }
  };

  // ---------------------------------------------------------------------------
  // Görünüm

  const sample = mode === "sample";
  const painted = !!selection.labels;
  const summary = color ? summaries.find((x) => x.id === color.set) : undefined;
  const label = sample
    ? `Örnek oda fotoğrafı. ${color ? `Duvarlar ${color.name} rengine boyalı.` : "Bir renk seçtiğinizde duvarlar o renge boyanır."}`
    : `Oda fotoğrafınız. ${hint} ${color ? `Seçilen renk: ${color.name}.` : ""}`;

  return (
    <div ref={rootRef} className="grid scroll-mt-(--header-h) grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Sahne: mobilde renk seçerken fotoğraf görünür kalsın diye yapışkan */}
      <div className="min-w-0 max-lg:sticky max-lg:top-(--header-h) max-lg:z-20 max-lg:-mx-2 max-lg:bg-paper max-lg:px-2 max-lg:pt-2 max-lg:pb-1 max-lg:[@media(max-height:34rem)]:static lg:col-span-7 xl:col-span-8">
        <div
          className={`rounded-2xl bg-white p-2 shadow-card transition-shadow sm:p-3 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:z-20 ${
            dragOver ? "shadow-[inset_0_0_0_3px_var(--color-brand)]" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void openFile(e.dataTransfer.files?.[0]);
          }}
        >
          <div className="grid place-items-center overflow-hidden rounded-xl bg-ink/[0.04]">
            <div className="relative">
              {/* Örnek oda, betik çalışmadan da görünür; boyanmış tuval üstüne oturur */}
              {sample ? (
                // Ekranda cihaza uygun boyutta (WebP/AVIF); tuval piksel verisi için özgün JPEG'i ayrıca okur
                <NextImage
                  src={SAMPLE_ROOM.src}
                  alt=""
                  width={SAMPLE_ROOM.width}
                  height={SAMPLE_ROOM.height}
                  sizes="(min-width: 1024px) 50rem, 100vw"
                  loading="eager"
                  fetchPriority="high"
                  className="absolute inset-0 size-full"
                />
              ) : null}
              <canvas
                ref={canvasRef}
                width={dims.w}
                height={dims.h}
                role="img"
                aria-label={label}
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => {
                  downRef.current = null;
                }}
                className={`relative block h-auto max-h-[34svh] w-auto max-w-full select-none opacity-0 transition-opacity duration-300 data-drawn:opacity-100 motion-reduce:transition-none sm:max-h-[40svh] lg:max-h-[calc(100svh-var(--header-h)-11rem)]`}
                style={{ touchAction: "manipulation", cursor: sample ? "default" : busy ? "progress" : "crosshair" }}
              />
              {busy && !sample ? (
                <div className="absolute inset-0 grid place-items-center bg-white/45" aria-hidden="true">
                  <span className="size-10 animate-spin rounded-full border-4 border-ink/15 border-t-brand" />
                </div>
              ) : null}
            </div>
          </div>

          {/* Seçili renk ve fotoğraf değiştirme */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-1">
            <div className="flex min-w-0 items-center gap-2.5">
              {color ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-8 flex-none rounded-lg shadow-[inset_0_0_0_1px_rgb(15_27_61/0.12)]"
                    style={{ background: `#${color.hex}` }}
                  />
                  <p className="min-w-0 text-[0.875rem] leading-tight">
                    <span className="block truncate font-semibold">{color.name}</span>
                    <span className="tabular block text-[0.8125rem] text-ink-60">
                      {summary ? `${shortSetLabel(summary)} · ` : ""}#{color.hex}
                    </span>
                  </p>
                </>
              ) : (
                <p className="text-[0.875rem] leading-snug font-medium text-ink-80 sm:text-[0.9375rem]">
                  <span className="sm:hidden">Aşağıdan bir renge dokunun.</span>
                  <span className="hidden sm:inline lg:hidden">Aşağıdan bir renge dokunun, duvarlar o renge boyansın.</span>
                  <span className="hidden lg:inline">Sağdan bir renge dokunun, duvarlar o renge boyansın.</span>
                </p>
              )}
            </div>
            <div className="flex flex-none gap-1.5">
              {sample ? null : (
                <button
                  type="button"
                  onClick={() => void showSample()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-[0.875rem] font-semibold text-brand hover:bg-paper"
                >
                  <IconImage size={18} /> Örnek oda
                </button>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={sample ? "btn btn-ghost btn-sm" : "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-[0.875rem] font-semibold text-brand hover:bg-paper"}
              >
                <IconCamera size={18} />
                {sample ? (
                  <>
                    <span className="sm:hidden">Kendi odanız</span>
                    <span className="hidden sm:inline">Kendi odanızla deneyin</span>
                  </>
                ) : (
                  "Başka fotoğraf"
                )}
              </button>
            </div>
          </div>

          {sample ? null : (
            <div className="mt-1.5 flex items-start justify-between gap-3 px-1">
              <p role="status" className="min-h-[2.5em] text-[0.8125rem] leading-snug text-ink-80">
                {hint}
              </p>
              {painted ? (
                <button type="button" onClick={reset} className="flex-none text-[0.8125rem] font-semibold text-ink-60 underline hover:text-ink">
                  Baştan başla
                </button>
              ) : null}
            </div>
          )}

          {error ? (
            <p role="alert" className="mx-1 mt-2 rounded-xl bg-danger-soft p-3 text-[0.9375rem] font-medium text-danger-ink">
              {error}
            </p>
          ) : null}
        </div>
      </div>

      {/* Panel */}
      <div className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4">
        <section aria-labelledby={`${uid}-colors`} className="rounded-2xl bg-white p-4 shadow-card sm:p-5">
          <h2 id={`${uid}-colors`} className="text-[1.0625rem] font-semibold">
            Renk seçin
          </h2>
          <p className="mt-1 text-[0.875rem] text-ink-60">
            Kartelayı ve ana rengi seçin, sonra bir tona dokunun; {sample ? "örnek odanın duvarları" : "boyadığınız duvarlar"} hemen o renge boyanır.
          </p>
          <div className="mt-4">
            {/* Beyaz duvarda farkı hemen görülen bir ana renkle açılır */}
            <ColorPicker summaries={summaries} value={color} onPick={pickColor} initialFamily="Mavi" idPrefix={`${uid}-cp`} />
          </div>
        </section>

        {color ? (
          <section aria-labelledby={`${uid}-share`} className="rounded-2xl bg-ink p-4 text-white sm:p-5">
            <h2 id={`${uid}-share`} className="text-[1.0625rem] font-semibold">
              Beğendiniz mi?
            </h2>
            <p className="mt-1 text-[0.9375rem] text-white/80">
              Renk kodunu WhatsApp&apos;tan bize gönderin; fiyatı bu renkle verelim.
              {sample ? " Kendi odanızın fotoğrafında da deneyebilirsiniz." : " Görseli kaydedip aynı sohbete ekleyebilirsiniz."}
            </p>
            <div className="mt-4 grid gap-2">
              <a
                href={whatsappHref(waText(color))}
                target="_blank"
                rel="noopener"
                data-placement="visualizer"
                onClick={() => track("color_whatsapp", { placement: "visualizer", colors: color.hex })}
                className="btn btn-wa"
              >
                <IconWhatsApp size={20} /> Rengi WhatsApp&apos;tan gönder<span className="sr-only"> (yeni sekmede açılır)</span>
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => void download(color)} className="btn btn-ghost-light btn-sm">
                  <IconDownload size={18} /> Görseli kaydet
                </button>
                {canShare ? (
                  <button type="button" onClick={() => void share(color)} className="btn btn-ghost-light btn-sm">
                    <IconShare size={18} /> Paylaş
                  </button>
                ) : (
                  <Link href="/ucretsiz-kesif" className="btn btn-ghost-light btn-sm">
                    Ücretsiz keşif <IconArrowRight size={18} />
                  </Link>
                )}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void openFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
