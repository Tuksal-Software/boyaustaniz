"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { PaletteSummary } from "@/content/colors-summary";
import { ColorPicker, shortSetLabel } from "@/components/palette/color-picker";
import {
  IconArrowRight,
  IconBrush,
  IconCamera,
  IconCompare,
  IconClose,
  IconDownload,
  IconEraser,
  IconImage,
  IconPlus,
  IconShare,
  IconTapAdd,
  IconTapRemove,
  IconUndo,
  IconWhatsApp,
} from "@/components/icons";
import { site, whatsappHref } from "@/config/site";
import { track } from "@/lib/track";
import { isPaletteSetId, type PickedColor } from "@/lib/palette";
import {
  analyze,
  geodesicSplit,
  growRegion,
  hexToRgbTuple,
  layerAlpha,
  paintStroke,
  referenceLuminance,
  render,
  type Analysis,
  type Layer,
  type Seed,
} from "@/lib/wall-paint";

// ---------------------------------------------------------------------------
// Tipler

type Tool = "include" | "exclude" | "brush" | "erase";

type Surface = {
  id: number;
  color: PickedColor;
  tolerance: number;
  seeds: Seed[];
  /** Dahil tohumlarından büyütülen bölgelerin birleşimi */
  region: Uint8Array | null;
  /** Hariç tohumları varsa jeodezik ayırma sonucu */
  split: Uint8Array | null;
  /** Fırçayla eklenen / silgiyle çıkarılan pikseller */
  add: Uint8Array | null;
  erase: Uint8Array | null;
  /** Önbellek anahtarı; her değişiklikte artar */
  rev: number;
};

type Doc = { surfaces: Surface[]; active: number };

type Img = { w: number; h: number; orig: ImageData; an: Analysis; sample: boolean };

const MAX_SURFACES = 3;

/** Filli Boya iç cephe kartelasından, fotoğrafta belirgin görünen başlangıç renkleri */
const DEFAULT_COLORS: PickedColor[] = [
  { name: "Kaktüs 60", hex: "82A686", family: "Yeşil", set: "filli-ic" },
  { name: "Rüzgar 85", hex: "7E94B3", family: "Mavi", set: "filli-ic" },
  { name: "Eylül 30", hex: "C47858", family: "Turuncu", set: "filli-ic" },
];

const TOOLS: { id: Tool; label: string; short: string; Icon: typeof IconTapAdd; hint: string }[] = [
  { id: "include", label: "Duvar seç", short: "Seç", Icon: IconTapAdd, hint: "Boyamak istediğiniz duvara dokunun." },
  { id: "exclude", label: "Hariç tut", short: "Hariç", Icon: IconTapRemove, hint: "Boyanmaması gereken yere (tavan, dolap…) dokunun." },
  { id: "brush", label: "Fırça", short: "Fırça", Icon: IconBrush, hint: "Eksik kalan kenarları fırçayla boyayın." },
  { id: "erase", label: "Silgi", short: "Silgi", Icon: IconEraser, hint: "Taşan yerleri silgiyle temizleyin." },
];

function newSurface(id: number, color: PickedColor): Surface {
  return { id, color, tolerance: 0.5, seeds: [], region: null, split: null, add: null, erase: null, rev: 0 };
}

function union(a: Uint8Array | null, b: Uint8Array): Uint8Array {
  if (!a) return b;
  const out = a.slice();
  for (let i = 0; i < b.length; i++) if (b[i]) out[i] = 1;
  return out;
}

function count(m: Uint8Array | null) {
  if (!m) return 0;
  let c = 0;
  for (let i = 0; i < m.length; i++) c += m[i];
  return c;
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));

// ---------------------------------------------------------------------------

export function WallVisualizer({ summaries }: { summaries: PaletteSummary[] }) {
  const uid = useId();
  const [phase, setPhase] = useState<"empty" | "loading" | "ready" | "error">("empty");
  const [error, setError] = useState("");
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [doc, setDoc] = useState<Doc>({ surfaces: [newSurface(1, DEFAULT_COLORS[0])], active: 1 });
  const [tool, setTool] = useState<Tool>("include");
  const [brush, setBrush] = useState(22);
  const [compare, setCompare] = useState(false);
  const [split, setSplit] = useState(50);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");
  const [historyLen, setHistoryLen] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [canShare, setCanShare] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [isSample, setIsSample] = useState(false);

  const displayRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<Img | null>(null);
  const origCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const resCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outRef = useRef<ImageData | null>(null);
  const docRef = useRef(doc);
  const historyRef = useRef<Doc[]>([]);
  const strokeRef = useRef<{ last: { x: number; y: number }; tick: number } | null>(null);
  const downRef = useRef<{ cx: number; cy: number; t: number } | null>(null);
  const rafRef = useRef(0);
  const tolTimer = useRef<number | undefined>(undefined);
  const layerCache = useRef(new Map<number, { key: string; alpha: Uint8Array; yRef: number }>());
  const viewRef = useRef({ compare, split });

  const active = doc.surfaces.find((s) => s.id === doc.active) ?? doc.surfaces[0];

  useEffect(() => {
    docRef.current = doc;
  }, [doc]);
  useEffect(() => {
    viewRef.current = { compare, split };
  }, [compare, split]);

  // ---------------------------------------------------------------------------
  // Çizim

  const composite = useCallback(() => {
    const img = imgRef.current;
    const display = displayRef.current;
    const res = resCanvasRef.current;
    const orig = origCanvasRef.current;
    if (!img || !display || !res || !orig) return;
    const ctx = display.getContext("2d")!;
    ctx.drawImage(res, 0, 0);
    const { compare: cmp, split: sp } = viewRef.current;
    const scale = img.w / Math.max(1, display.getBoundingClientRect().width);
    if (cmp) {
      const sx = Math.round((img.w * sp) / 100);
      if (sx > 0) ctx.drawImage(orig, 0, 0, sx, img.h, 0, 0, sx, img.h);
      ctx.fillStyle = "#fff";
      ctx.fillRect(sx - 1.5 * scale, 0, 3 * scale, img.h);
      return;
    }
    // Etkin yüzeyin dokunma noktaları
    const s = docRef.current.surfaces.find((x) => x.id === docRef.current.active);
    if (!s) return;
    const r = 8 * scale;
    for (const seed of s.seeds) {
      ctx.beginPath();
      ctx.arc(seed.x, seed.y, r, 0, Math.PI * 2);
      ctx.fillStyle = seed.include ? "#1F3FD1" : "#D93A3A";
      ctx.fill();
      ctx.lineWidth = 2.5 * scale;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(seed.x - r * 0.5, seed.y);
      ctx.lineTo(seed.x + r * 0.5, seed.y);
      if (seed.include) {
        ctx.moveTo(seed.x, seed.y - r * 0.5);
        ctx.lineTo(seed.x, seed.y + r * 0.5);
      }
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
    }
  }, []);

  const renderNow = useCallback(() => {
    const img = imgRef.current;
    const res = resCanvasRef.current;
    const out = outRef.current;
    if (!img || !res || !out) return;
    const { w, h, an, orig } = img;
    const n = w * h;
    const d = docRef.current;

    // Etiketler: sonraki yüzey öncekini ezer (vurgu duvarı için)
    const labels = new Uint8Array(n);
    for (const s of d.surfaces) {
      const base = s.split ?? s.region;
      if (!base && !s.add) continue;
      const { add, erase } = s;
      for (let i = 0; i < n; i++) {
        let v = base ? base[i] : 0;
        if (add && add[i]) v = 1;
        if (erase && erase[i]) v = 0;
        if (v) labels[i] = s.id;
      }
    }

    const tick = strokeRef.current?.tick ?? 0;
    const layers: Layer[] = [];
    d.surfaces.forEach((s, idx) => {
      // Bu yüzeyin kapsamı, kendisinden sonraki yüzeylere de bağlı
      const key = d.surfaces
        .slice(idx)
        .map((x) => `${x.id}.${x.rev}${x.id === d.active ? `.${tick}` : ""}`)
        .join("|");
      let cached = layerCache.current.get(s.id);
      if (!cached || cached.key !== key) {
        const alpha = layerAlpha(labels, w, h, s.id);
        // Fırça darbesi sırasında referans parlaklık sabit kalsın (titreme olmasın)
        const yRef = tick && cached ? cached.yRef : referenceLuminance(labels, an.Y, s.id);
        cached = { key, alpha, yRef };
        layerCache.current.set(s.id, cached);
      }
      layers.push({ alpha: cached.alpha, rgb: hexToRgbTuple(s.color.hex), yRef: cached.yRef });
    });

    render(orig.data, an.Y, layers, out.data);
    res.getContext("2d")!.putImageData(out, 0, 0);
    composite();
  }, [composite]);

  const scheduleRender = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(renderNow);
  }, [renderNow]);

  useEffect(() => {
    if (phase === "ready") scheduleRender();
  }, [doc, phase, scheduleRender]);

  useEffect(() => {
    if (phase === "ready") composite();
  }, [compare, split, phase, composite]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // Pencere boyutu değişince işaretçi boyutları güncellensin
  useEffect(() => {
    if (phase !== "ready") return;
    const onResize = () => composite();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [phase, composite]);

  // ---------------------------------------------------------------------------
  // Başlangıç: adres çubuğundan renk (?set=ral-klasik&hex=F7F9EF&ad=…) ve paylaşım desteği

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const set = p.get("set") ?? "";
    const hex = (p.get("hex") ?? "").replace("#", "").toUpperCase();
    const ids = summaries.map((s) => s.id);
    if (isPaletteSetId(set, ids) && /^[0-9A-F]{6}$/.test(hex)) {
      const color: PickedColor = { set, hex, name: p.get("ad") ?? `#${hex}`, family: p.get("aile") ?? "" };
      // Dış kaynaktan (adres çubuğu) gelen tek seferlik başlangıç değeri
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDoc((d) => ({ ...d, surfaces: d.surfaces.map((s, i) => (i === 0 ? { ...s, color, rev: s.rev + 1 } : s)) }));
    }
    try {
      const probe = new File([new Uint8Array(1)], "x.jpg", { type: "image/jpeg" });
      setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
    } catch {
      setCanShare(false);
    }
  }, [summaries]);

  // ---------------------------------------------------------------------------
  // Fotoğraf yükleme

  const setupImage = useCallback(
    async (source: CanvasImageSource & { width: number; height: number }, sample: boolean) => {
      setPhase("loading");
      setError("");
      setCompare(false);
      await nextFrame();
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const maxEdge = coarse ? 1100 : 1400;
      const scale = Math.min(1, maxEdge / Math.max(source.width, source.height));
      const w = Math.max(1, Math.round(source.width * scale));
      const h = Math.max(1, Math.round(source.height * scale));

      const orig = document.createElement("canvas");
      orig.width = w;
      orig.height = h;
      const octx = orig.getContext("2d", { willReadFrequently: true })!;
      octx.imageSmoothingQuality = "high";
      octx.drawImage(source, 0, 0, w, h);
      const data = octx.getImageData(0, 0, w, h);
      const res = document.createElement("canvas");
      res.width = w;
      res.height = h;
      origCanvasRef.current = orig;
      resCanvasRef.current = res;
      outRef.current = new ImageData(new Uint8ClampedArray(data.data), w, h);

      const an = analyze(data.data, w, h);
      imgRef.current = { w, h, orig: data, an, sample };
      layerCache.current.clear();
      historyRef.current = [];
      setHistoryLen(0);
      setDims({ w, h });
      setIsSample(sample);
      setDoc((d) => {
        const first = d.surfaces[0];
        return { surfaces: [{ ...newSurface(1, first.color), rev: first.rev + 1 }], active: 1 };
      });
      setTool("include");
      setHint(TOOLS[0].hint);
      setPhase("ready");
      // Fotoğraf açılınca sahneyi görünür alana getir (mobilde yükleme alanı ekranın altında kalabiliyor)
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
    },
    [],
  );

  const openFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name)) {
        setError("Bu dosya bir fotoğraf değil. JPG ya da PNG seçin.");
        setPhase((p) => (p === "loading" ? "empty" : p));
        return;
      }
      setPhase("loading");
      try {
        let bmp: ImageBitmap | HTMLImageElement;
        try {
          bmp = await createImageBitmap(file);
        } catch {
          bmp = await new Promise<HTMLImageElement>((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => reject(new Error("decode"));
            im.src = url;
          });
        }
        await setupImage(bmp, false);
        track("visualizer_photo", { source: "upload" });
      } catch {
        setPhase("error");
        setError("Fotoğraf açılamadı. Telefonunuzun kamera ayarında biçim olarak JPG seçip tekrar deneyin.");
      }
    },
    [setupImage],
  );

  const openSample = useCallback(async () => {
    setPhase("loading");
    try {
      const im = new Image();
      im.decoding = "async";
      im.src = "/visualizer/ornek-salon.jpg";
      await im.decode();
      await setupImage(im, true);
      track("visualizer_photo", { source: "sample" });
    } catch {
      setPhase("error");
      setError("Örnek fotoğraf yüklenemedi. Sayfayı yenileyip tekrar deneyin.");
    }
  }, [setupImage]);

  // ---------------------------------------------------------------------------
  // Belge güncelleme ve geri alma

  const commit = useCallback((next: Doc) => {
    historyRef.current.push(docRef.current);
    if (historyRef.current.length > 25) historyRef.current.shift();
    setHistoryLen(historyRef.current.length);
    docRef.current = next;
    setDoc(next);
  }, []);

  const updateSurface = (d: Doc, id: number, patch: Partial<Surface>): Doc => ({
    ...d,
    surfaces: d.surfaces.map((s) => (s.id === id ? { ...s, ...patch, rev: s.rev + 1 } : s)),
  });

  const undo = () => {
    const prev = historyRef.current.pop();
    if (!prev) return;
    setHistoryLen(historyRef.current.length);
    docRef.current = prev;
    setDoc(prev);
    setHint("Son işlem geri alındı.");
  };

  // ---------------------------------------------------------------------------
  // Dokunma: dahil et / hariç tut

  const tap = async (x: number, y: number) => {
    const img = imgRef.current;
    if (!img) return;
    const d = docRef.current;
    const s = d.surfaces.find((v) => v.id === d.active)!;
    setBusy(true);
    await nextFrame();
    try {
      if (tool === "include") {
        const grown = growRegion(img.an, x, y, { tolerance: s.tolerance });
        const size = count(grown);
        if (size < img.w * img.h * 0.002) {
          setHint("Burada belirgin bir yüzey bulunamadı. Seçim genişliğini artırın ya da fırçayı kullanın.");
          return;
        }
        const seeds = [...s.seeds, { x, y, include: true }];
        const region = union(s.region, grown);
        const hasExclude = seeds.some((v) => !v.include);
        const splitMask = hasExclude ? geodesicSplit(img.an, region, seeds) : null;
        // Daha önce silinen bir yere yeniden dokunulduysa silgiyi o bölgede kaldır
        let erase = s.erase;
        if (erase) {
          erase = erase.slice();
          for (let i = 0; i < grown.length; i++) if (grown[i]) erase[i] = 0;
        }
        commit(updateSurface(d, s.id, { seeds, region, split: splitMask, erase }));
        setHint(
          s.seeds.length === 0
            ? "Duvar boyandı. Taşan yer olduysa “Hariç tut”u seçip oraya dokunun; eksik kalan yerlere tekrar dokunun."
            : "Seçime eklendi.",
        );
        track("visualizer_select", { tool: "include", n: seeds.length });
      } else if (tool === "exclude") {
        if (!s.region || !s.region[Math.round(y) * img.w + Math.round(x)]) {
          setHint("Bu nokta zaten boyanmıyor. Taşan (boyanmış) bir yere dokunun.");
          return;
        }
        const seeds = [...s.seeds, { x, y, include: false }];
        const splitMask = geodesicSplit(img.an, s.region, seeds);
        commit(updateSurface(d, s.id, { seeds, split: splitMask }));
        setHint("Hariç tutuldu. Sınır, en belirgin kenara oturtuldu.");
        track("visualizer_select", { tool: "exclude" });
      }
    } finally {
      setBusy(false);
    }
  };

  // Seçim genişliği değişince etkin yüzeyi yeniden hesapla
  const recompute = (id: number, tolerance: number) => {
    const img = imgRef.current;
    if (!img) return;
    const d = docRef.current;
    const s = d.surfaces.find((v) => v.id === id);
    if (!s) return;
    const includes = s.seeds.filter((v) => v.include);
    if (!includes.length) {
      setDoc(updateSurface(d, id, { tolerance }));
      return;
    }
    let region: Uint8Array | null = null;
    for (const seed of includes) region = union(region, growRegion(img.an, seed.x, seed.y, { tolerance }));
    const splitMask = s.seeds.some((v) => !v.include) ? geodesicSplit(img.an, region!, s.seeds) : null;
    commit(updateSurface(d, id, { tolerance, region, split: splitMask }));
  };

  const onTolerance = (v: number) => {
    const id = docRef.current.active;
    // Kaydırıcı hemen tepki versin; hesap kısa bir duraksamadan sonra yapılır
    setDoc((d) => ({ ...d, surfaces: d.surfaces.map((s) => (s.id === id ? { ...s, tolerance: v } : s)) }));
    window.clearTimeout(tolTimer.current);
    tolTimer.current = window.setTimeout(() => recompute(id, v), 160);
  };

  // ---------------------------------------------------------------------------
  // İşaretçi olayları

  const toImage = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const img = imgRef.current!;
    return {
      x: ((e.clientX - rect.left) / rect.width) * img.w,
      y: ((e.clientY - rect.top) / rect.height) * img.h,
      scale: img.w / rect.width,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "ready" || busy) return;
    if (tool === "brush" || tool === "erase") {
      e.currentTarget.setPointerCapture(e.pointerId);
      const img = imgRef.current!;
      const p = toImage(e);
      const d = docRef.current;
      const s = d.surfaces.find((v) => v.id === d.active)!;
      const n = img.w * img.h;
      // Darbe başında kopyala (geri alma için önceki hal korunur)
      const add = s.add ? s.add.slice() : new Uint8Array(n);
      const erase = s.erase ? s.erase.slice() : new Uint8Array(n);
      commit(updateSurface(d, s.id, { add, erase }));
      strokeRef.current = { last: { x: p.x, y: p.y }, tick: 1 };
      applyStroke(p.x, p.y, p.x, p.y, brush * p.scale);
      return;
    }
    downRef.current = { cx: e.clientX, cy: e.clientY, t: e.timeStamp };
  };

  const applyStroke = (x0: number, y0: number, x1: number, y1: number, r: number) => {
    const img = imgRef.current!;
    const s = docRef.current.surfaces.find((v) => v.id === docRef.current.active)!;
    if (!s.add || !s.erase) return;
    if (tool === "brush") {
      paintStroke(s.add, img.w, img.h, x0, y0, x1, y1, r, 1);
      paintStroke(s.erase, img.w, img.h, x0, y0, x1, y1, r, 0);
    } else {
      paintStroke(s.erase, img.w, img.h, x0, y0, x1, y1, r, 1);
      paintStroke(s.add, img.w, img.h, x0, y0, x1, y1, r, 0);
    }
    if (strokeRef.current) strokeRef.current.tick++;
    scheduleRender();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "ready") return;
    if (e.pointerType === "mouse") {
      // İmleç halkası, tuvali saran kutuya göre konumlanır
      const box = e.currentTarget.parentElement!.getBoundingClientRect();
      setCursor({ x: e.clientX - box.left, y: e.clientY - box.top });
    }
    const st = strokeRef.current;
    if (!st) return;
    const p = toImage(e);
    applyStroke(st.last.x, st.last.y, p.x, p.y, brush * p.scale);
    st.last = { x: p.x, y: p.y };
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (strokeRef.current) {
      strokeRef.current = null;
      // Darbe bitti: referans parlaklık ve kenar yumuşatma kesin değerleriyle yeniden hesaplansın
      const d = docRef.current;
      const next = updateSurface(d, d.active, {});
      docRef.current = next;
      setDoc(next);
      track("visualizer_select", { tool });
      return;
    }
    const down = downRef.current;
    downRef.current = null;
    if (!down) return;
    if (Math.hypot(e.clientX - down.cx, e.clientY - down.cy) > 10 || e.timeStamp - down.t > 900) return;
    const p = toImage(e);
    void tap(p.x, p.y);
  };

  // ---------------------------------------------------------------------------
  // Yüzeyler ve renk

  const pickColor = (c: PickedColor) => {
    const d = docRef.current;
    commit(updateSurface(d, d.active, { color: c }));
  };

  const addSurface = () => {
    const d = docRef.current;
    if (d.surfaces.length >= MAX_SURFACES) return;
    const id = Math.max(...d.surfaces.map((s) => s.id)) + 1;
    const used = new Set(d.surfaces.map((s) => s.color.hex));
    const color = DEFAULT_COLORS.find((c) => !used.has(c.hex)) ?? DEFAULT_COLORS[0];
    commit({ surfaces: [...d.surfaces, newSurface(id, color)], active: id });
    setTool("include");
    setHint("Yeni yüzey: farklı renk vermek istediğiniz duvara dokunun (vurgu duvarı gibi).");
  };

  const removeSurface = (id: number) => {
    const d = docRef.current;
    const rest = d.surfaces.filter((s) => s.id !== id);
    if (!rest.length) return;
    commit({ surfaces: rest, active: d.active === id ? rest[rest.length - 1].id : d.active });
  };

  const clearSurface = () => {
    const d = docRef.current;
    commit(updateSurface(d, d.active, { seeds: [], region: null, split: null, add: null, erase: null }));
    setHint(TOOLS[0].hint);
    setTool("include");
  };

  // ---------------------------------------------------------------------------
  // Dışa aktarma

  const usedSurfaces = doc.surfaces.filter((s) => s.region || s.add);

  const colorLine = (c: PickedColor) => {
    const sm = summaries.find((s) => s.id === c.set);
    const brand = sm ? `${sm.brand}${sm.brand === "RAL" ? "" : ` ${sm.scope.toLocaleLowerCase("tr-TR")}`}` : "";
    const name = c.name.startsWith("RAL") ? c.name : `${brand} · ${c.name}`;
    return `${name} (#${c.hex})`;
  };

  const waText = () => {
    const list = (usedSurfaces.length ? usedSurfaces : [active]).map(
      (s, i, arr) => `${arr.length > 1 ? `• Duvar ${i + 1}: ` : "• "}${colorLine(s.color)}`,
    );
    return `Merhaba, sitenizdeki “Odanızda deneyin” aracında şu ${list.length > 1 ? "renkleri" : "rengi"} beğendim:\n${list.join("\n")}\nOdamın görselini de ekliyorum. Bu renklerle boya için fiyat almak istiyorum.`;
  };

  const buildExport = async (): Promise<Blob | null> => {
    const img = imgRef.current;
    const res = resCanvasRef.current;
    if (!img || !res) return null;
    const { w, h } = img;
    const band = Math.round(Math.max(96, w * 0.1));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h + band;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(res, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, h, w, band);
    ctx.fillStyle = "#FFC93C";
    ctx.fillRect(0, h, w, Math.max(4, Math.round(band * 0.06)));
    const font = getComputedStyle(document.body).fontFamily;
    const pad = Math.round(band * 0.28);
    const sw = Math.round(band * 0.42);
    const top = h + Math.round((band - sw) / 2) + Math.round(band * 0.03);
    let x = pad;
    const list = usedSurfaces.length ? usedSurfaces : [active];
    const brandW = Math.round(w * 0.3);
    for (const s of list) {
      ctx.fillStyle = `#${s.color.hex}`;
      ctx.fillRect(x, top, sw, sw);
      ctx.strokeStyle = "rgba(15,27,61,.15)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, top + 0.5, sw - 1, sw - 1);
      ctx.fillStyle = "#0F1B3D";
      ctx.font = `600 ${Math.round(band * 0.16)}px ${font}`;
      const name = s.color.name;
      ctx.fillText(name, x + sw + band * 0.12, top + sw * 0.45, w - brandW - x - sw);
      ctx.font = `500 ${Math.round(band * 0.13)}px ${font}`;
      ctx.fillStyle = "#555F7C";
      const sm = summaries.find((v) => v.id === s.color.set);
      ctx.fillText(`${sm ? shortSetLabel(sm) : ""} · #${s.color.hex}`, x + sw + band * 0.12, top + sw * 0.95, w - brandW - x - sw);
      x += sw + band * 0.12 + Math.max(ctx.measureText(name).width, band * 1.6) + pad;
      if (x > w - brandW) break;
    }
    ctx.textAlign = "right";
    ctx.fillStyle = "#0F1B3D";
    ctx.font = `700 ${Math.round(band * 0.19)}px ${font}`;
    ctx.fillText("boyaustaniz.com", w - pad, top + sw * 0.45);
    ctx.font = `500 ${Math.round(band * 0.13)}px ${font}`;
    ctx.fillStyle = "#555F7C";
    ctx.fillText(`Renk denemesi · ${site.phone.display}`, w - pad, top + sw * 0.95);
    return new Promise((resolve) => c.toBlob(resolve, "image/jpeg", 0.9));
  };

  const download = async () => {
    const blob = await buildExport();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "boya-ustaniz-renk-denemesi.jpg";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    track("visualizer_download", { surfaces: usedSurfaces.length });
  };

  const share = async () => {
    const blob = await buildExport();
    if (!blob) return;
    const file = new File([blob], "boya-ustaniz-renk-denemesi.jpg", { type: "image/jpeg" });
    try {
      await navigator.share({ files: [file], text: waText() });
      track("visualizer_share", { surfaces: usedSurfaces.length });
    } catch {
      /* kullanıcı vazgeçti */
    }
  };

  // ---------------------------------------------------------------------------
  // Görünüm

  const ready = phase === "ready";
  const toolInfo = TOOLS.find((t) => t.id === tool)!;
  const canvasCursor = !ready ? "default" : tool === "brush" || tool === "erase" ? "none" : "crosshair";

  return (
    <div ref={rootRef} className="grid scroll-mt-(--header-h) grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Sahne */}
      {/* Mobilde fotoğraf, renk seçerken görünür kalsın diye sütunun tamamı yapışkan; geniş ekranda yalnızca sahne */}
      <div
        className={`min-w-0 lg:col-span-7 xl:col-span-8 ${
          ready || phase === "loading"
            ? "max-lg:sticky max-lg:top-(--header-h) max-lg:z-20 max-lg:-mx-2 max-lg:bg-paper max-lg:px-2 max-lg:pt-2 max-lg:pb-1 max-lg:[@media(max-height:34rem)]:static"
            : ""
        }`}
      >
        <div className={ready || phase === "loading" ? "lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:z-20" : ""}>
          {ready || phase === "loading" ? (
            <div className="rounded-2xl bg-white p-2 shadow-card sm:p-3">
              <div className="relative grid min-h-48 place-items-center overflow-hidden rounded-xl bg-ink/[0.04]">
                {dims ? (
                  <canvas
                    ref={displayRef}
                    width={dims.w}
                    height={dims.h}
                    role="img"
                    aria-label={`Oda fotoğrafı. ${toolInfo.hint} Seçilen renk: ${active.color.name}.`}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={() => {
                      strokeRef.current = null;
                      downRef.current = null;
                    }}
                    onPointerLeave={() => setCursor(null)}
                    className="block h-auto max-h-[34svh] w-auto max-w-full select-none sm:max-h-[40svh] lg:max-h-[calc(100svh-var(--header-h)-12rem)]"
                    style={{ touchAction: tool === "brush" || tool === "erase" ? "none" : "manipulation", cursor: canvasCursor }}
                  />
                ) : null}
                {cursor && (tool === "brush" || tool === "erase") && ready ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(15_27_61/0.6)]"
                    style={{
                      width: brush * 2,
                      height: brush * 2,
                      left: cursor.x - brush,
                      top: cursor.y - brush,
                    }}
                  />
                ) : null}
                {phase === "loading" || busy ? (
                  <div className="absolute inset-0 grid place-items-center bg-white/45" aria-hidden="true">
                    <span className="size-10 animate-spin rounded-full border-4 border-ink/15 border-t-brand" />
                  </div>
                ) : null}
              </div>

              {/* Araçlar */}
              {ready ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <fieldset className="flex flex-1 gap-1 rounded-xl bg-paper p-1">
                    <legend className="sr-only">Araç</legend>
                    {TOOLS.map((t) => (
                      <label
                        key={t.id}
                        className="relative flex min-h-11 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 text-[0.75rem] font-semibold text-ink-80 transition-colors has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-brand sm:flex-row sm:gap-1.5 sm:text-[0.875rem]"
                      >
                        <input
                          type="radio"
                          name={`${uid}-tool`}
                          value={t.id}
                          checked={tool === t.id}
                          onChange={() => {
                            setTool(t.id);
                            setHint(t.hint);
                          }}
                          className="sr-only"
                        />
                        <t.Icon size={18} />
                        <span className="sm:hidden">{t.short}</span>
                        <span className="hidden sm:inline">{t.label}</span>
                      </label>
                    ))}
                  </fieldset>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={undo}
                      disabled={!historyLen}
                      className="grid size-11 place-items-center rounded-xl bg-paper text-ink transition-colors hover:bg-paper-2 disabled:opacity-40"
                      aria-label="Geri al"
                      title="Geri al"
                    >
                      <IconUndo size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompare((v) => !v)}
                      aria-pressed={compare}
                      className={`grid size-11 place-items-center rounded-xl transition-colors ${compare ? "bg-ink text-white" : "bg-paper text-ink hover:bg-paper-2"}`}
                      aria-label="Önce ve sonra karşılaştır"
                      title="Önce / sonra"
                    >
                      <IconCompare size={20} />
                    </button>
                  </div>
                </div>
              ) : null}

              {ready ? (
                <div className="mt-2 px-1">
                  {compare ? (
                    <label className="flex items-center gap-3 text-[0.8125rem] font-medium text-ink-60">
                      <span className="w-14 flex-none">Önce</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={split}
                        onChange={(e) => setSplit(Number(e.target.value))}
                        className="w-full accent-brand"
                        aria-label="Karşılaştırma çizgisi"
                      />
                      <span className="w-14 flex-none text-right">Sonra</span>
                    </label>
                  ) : tool === "brush" || tool === "erase" ? (
                    <label className="flex items-center gap-3 text-[0.8125rem] font-medium text-ink-60">
                      <span className="w-24 flex-none">Fırça boyu</span>
                      <input
                        type="range"
                        min={6}
                        max={70}
                        value={brush}
                        onChange={(e) => setBrush(Number(e.target.value))}
                        className="w-full accent-brand"
                      />
                    </label>
                  ) : (
                    <label className="flex items-center gap-3 text-[0.8125rem] font-medium text-ink-60">
                      <span className="w-24 flex-none">Seçim payı</span>
                      <span aria-hidden="true" className="text-[0.75rem]">
                        Dar
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(active.tolerance * 100)}
                        onChange={(e) => onTolerance(Number(e.target.value) / 100)}
                        className="w-full accent-brand"
                        aria-valuetext={`%${Math.round(active.tolerance * 100)}`}
                      />
                      <span aria-hidden="true" className="text-[0.75rem]">
                        Geniş
                      </span>
                    </label>
                  )}
                  <p role="status" className="mt-1.5 min-h-[2.5em] text-[0.8125rem] leading-snug text-ink-80">
                    {hint}
                  </p>
                </div>
              ) : null}
            </div>
          ) : (
            <Dropzone
              phase={phase}
              error={error}
              dragOver={dragOver}
              setDragOver={setDragOver}
              onFile={openFile}
              onSample={openSample}
              fileRef={fileRef}
            />
          )}
        </div>
        {ready && isSample ? (
          <p className="mt-2 text-[0.75rem] text-ink-60">
            Örnek fotoğraf: Shixart1985,{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Modern_living_room_with_stylish_furniture_and_a_view_of_the_outdoors_in_a_cozy_apartment_setting.jpg"
              target="_blank"
              rel="noopener"
              className="underline"
            >
              CC BY 2.0
            </a>
            , Wikimedia Commons
          </p>
        ) : null}
      </div>

      {/* Panel */}
      <div className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4">
        {ready ? (
          <section aria-labelledby={`${uid}-surfaces`} className="rounded-2xl bg-white p-4 shadow-card sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 id={`${uid}-surfaces`} className="text-[1.0625rem] font-semibold">
                Boyanan yüzeyler
              </h2>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-[0.875rem] font-semibold text-brand hover:bg-paper"
              >
                <IconImage size={18} /> Başka fotoğraf
              </button>
            </div>
            <ul className="mt-3 space-y-2">
              {doc.surfaces.map((s, i) => {
                const on = s.id === doc.active;
                const hasSel = !!(s.region || s.add);
                return (
                  <li key={s.id} className="flex items-stretch gap-2">
                    <button
                      type="button"
                      onClick={() => setDoc((d) => ({ ...d, active: s.id }))}
                      aria-pressed={on}
                      className={`flex min-h-14 flex-1 items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-shadow ${
                        on ? "bg-white shadow-[inset_0_0_0_2px_var(--color-ink)]" : "bg-paper hover:shadow-[inset_0_0_0_1.5px_var(--color-line)]"
                      }`}
                    >
                      <span aria-hidden="true" className="size-10 flex-none rounded-lg shadow-[inset_0_0_0_1px_rgb(15_27_61/0.12)]" style={{ background: `#${s.color.hex}` }} />
                      <span className="min-w-0">
                        <span className="block text-[0.75rem] font-semibold tracking-wide text-ink-60 uppercase">
                          Yüzey {i + 1}
                          {hasSel ? "" : " · seçilmedi"}
                        </span>
                        <span className="block truncate font-semibold">{s.color.name}</span>
                      </span>
                    </button>
                    {doc.surfaces.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeSurface(s.id)}
                        className="grid w-10 flex-none place-items-center rounded-xl text-ink-60 hover:bg-paper"
                        aria-label={`Yüzey ${i + 1}'i kaldır`}
                      >
                        <IconClose size={18} />
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              {doc.surfaces.length < MAX_SURFACES ? (
                <button type="button" onClick={addSurface} className="btn btn-ghost btn-sm">
                  <IconPlus size={18} /> Vurgu duvarı ekle
                </button>
              ) : null}
              {active.region || active.add ? (
                <button type="button" onClick={clearSurface} className="btn btn-ghost btn-sm">
                  Seçimi temizle
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        <section aria-labelledby={`${uid}-colors`} className="rounded-2xl bg-white p-4 shadow-card sm:p-5">
          <h2 id={`${uid}-colors`} className="text-[1.0625rem] font-semibold">
            {ready ? (
              <>
                Renk seçin <span className="font-normal text-ink-60">· Yüzey {doc.surfaces.findIndex((s) => s.id === active.id) + 1}</span>
              </>
            ) : (
              "Önce rengi seçebilirsiniz"
            )}
          </h2>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-paper p-2.5">
            <span aria-hidden="true" className="size-11 flex-none rounded-lg shadow-[inset_0_0_0_1px_rgb(15_27_61/0.12)]" style={{ background: `#${active.color.hex}` }} />
            <div className="min-w-0">
              <p className="truncate font-semibold">{active.color.name}</p>
              <p className="tabular text-[0.8125rem] text-ink-60">
                {(() => {
                  const sm = summaries.find((x) => x.id === active.color.set);
                  return sm ? `${shortSetLabel(sm)} · ` : "";
                })()}
                #{active.color.hex}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <ColorPicker summaries={summaries} value={active.color} onPick={pickColor} idPrefix={`${uid}-cp`} />
          </div>
        </section>

        {ready ? (
          <section aria-labelledby={`${uid}-share`} className="rounded-2xl bg-ink p-4 text-white sm:p-5">
            <h2 id={`${uid}-share`} className="text-[1.0625rem] font-semibold">
              Beğendiniz mi?
            </h2>
            <p className="mt-1 text-[0.9375rem] text-white/80">
              Görseli kaydedin, renk kodlarını WhatsApp&apos;tan bize gönderin; fiyatı bu renklerle verelim.
            </p>
            <div className="mt-4 grid gap-2">
              <a
                href={whatsappHref(waText())}
                target="_blank"
                rel="noopener"
                data-placement="visualizer"
                onClick={() => track("color_whatsapp", { placement: "visualizer", colors: usedSurfaces.map((s) => s.color.hex).join(",") })}
                className="btn btn-wa"
              >
                <IconWhatsApp size={20} /> Renkleri WhatsApp&apos;tan gönder<span className="sr-only"> (yeni sekmede açılır)</span>
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={download} className="btn btn-ghost-light btn-sm">
                  <IconDownload size={18} /> Görseli kaydet
                </button>
                {canShare ? (
                  <button type="button" onClick={share} className="btn btn-ghost-light btn-sm">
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

// ---------------------------------------------------------------------------

function Dropzone({
  phase,
  error,
  dragOver,
  setDragOver,
  onFile,
  onSample,
  fileRef,
}: {
  phase: "empty" | "loading" | "ready" | "error";
  error: string;
  dragOver: boolean;
  setDragOver: (v: boolean) => void;
  onFile: (f: File | undefined | null) => void;
  onSample: () => void;
  fileRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onFile(e.dataTransfer.files?.[0]);
      }}
      className={`relative overflow-hidden rounded-2xl bg-white p-6 shadow-card transition-shadow sm:p-10 ${
        dragOver ? "shadow-[inset_0_0_0_3px_var(--color-brand)]" : ""
      }`}
    >
      {/* Köşelerde maskeleme bandı */}
      <span aria-hidden="true" className="absolute -top-1 left-8 h-6 w-20 rotate-[-4deg] rounded-[3px] bg-tape/90" />
      <span aria-hidden="true" className="absolute -top-1 right-10 h-6 w-14 rotate-[5deg] rounded-[3px] bg-tape/90" />

      <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <span className="grid size-14 place-items-center rounded-2xl bg-brand text-white">
            <IconCamera size={28} />
          </span>
          <h2 className="mt-5 text-[1.625rem] leading-tight font-semibold tracking-tight sm:text-[2rem]">
            Odanızın fotoğrafını yükleyin.
          </h2>
          <p className="mt-2 max-w-md text-ink-60">
            Duvarı karşıdan, gün ışığında çekin. Fotoğraf cihazınızda işlenir; hiçbir yere yüklenmez.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-primary">
              <IconCamera size={20} /> Fotoğraf seç ya da çek
            </button>
            <button type="button" onClick={onSample} className="btn btn-ghost">
              Örnek odayla dene
            </button>
          </div>
          <p className="mt-3 hidden text-[0.8125rem] text-ink-60 md:block">Fotoğrafı bu alana sürükleyip de bırakabilirsiniz.</p>
          {error ? (
            <p role="alert" className="mt-4 rounded-xl bg-danger/10 p-3 text-[0.9375rem] text-ink">
              {error}
            </p>
          ) : null}
          {phase === "loading" ? (
            <p role="status" className="mt-4 text-[0.9375rem] text-ink-60">
              Fotoğraf hazırlanıyor…
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onSample}
          className="group relative hidden w-64 overflow-hidden rounded-xl shadow-card md:block"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/visualizer/ornek-salon-kucuk.webp" alt="" width={480} height={320} loading="lazy" className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <span className="absolute inset-x-2 bottom-2 rounded-lg bg-white/92 px-3 py-1.5 text-left text-[0.8125rem] font-semibold text-ink">
            Örnek salonla dene
          </span>
        </button>
      </div>

      <ol className="mt-8 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-3">
        {[
          ["Duvara dokunun", "Duvar otomatik seçilir; gölgesi ve ışığı korunur."],
          ["Rengi seçin", "Filli Boya, Permolit ya da RAL kodundan."],
          ["Bize gönderin", "Görseli kaydedin, renkleri WhatsApp'tan iletin."],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-3">
            <span className="tabular grid size-8 flex-none place-items-center rounded-lg bg-tape text-sm font-bold text-ink">{i + 1}</span>
            <span>
              <span className="block font-semibold">{t}</span>
              <span className="block text-[0.875rem] text-ink-60">{d}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
