import Link from "next/link";
import { paletteSummaries } from "@/content/colors-summary";
import { slugify } from "@/lib/slug";
import { IconArrowRight } from "@/components/icons";

export function PaletteTeaser() {
  const ic = paletteSummaries.find((p) => p.id === "filli-ic")!;
  const dis = paletteSummaries.find((p) => p.id === "filli-dis")!;
  return (
    <div>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {ic.families.map((f) => (
          <li key={f.name}>
            <Link
              href={`/renk-kartelasi#${ic.id}-${slugify(f.name)}`}
              className="group flex items-stretch overflow-hidden rounded-xl bg-white shadow-card transition-transform hover:-translate-y-0.5"
            >
              <span className="flex w-16 flex-none flex-col" aria-hidden="true">
                {f.samples.slice(1, 6).map((hex) => (
                  <span key={hex} className="flex-1" style={{ background: `#${hex}` }} />
                ))}
              </span>
              <span className="flex flex-1 items-center justify-between gap-2 px-3.5 py-3">
                <span>
                  <span className="block text-[0.9875rem] font-semibold">{f.name}</span>
                  <span className="tabular block text-[0.8125rem] text-ink-60">{f.count} ton</span>
                </span>
                <IconArrowRight size={18} className="text-ink-40 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href={`/renk-kartelasi#${dis.id}`}
            className="flex h-full min-h-[4.5rem] items-center justify-between gap-2 rounded-xl bg-ink px-4 py-3 text-white transition-colors hover:bg-brand"
          >
            <span>
              <span className="block text-[0.9875rem] font-semibold">Dış cephe</span>
              <span className="tabular block text-[0.8125rem] text-white/70">{dis.total} ton</span>
            </span>
            <IconArrowRight size={18} />
          </Link>
        </li>
      </ul>
    </div>
  );
}
