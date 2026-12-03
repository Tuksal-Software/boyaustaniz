import type { ReactNode } from "react";

type Tone = "paper" | "white" | "brand" | "ink" | "tape";

const toneClass: Record<Tone, string> = {
  paper: "bg-paper text-ink",
  white: "bg-white text-ink",
  brand: "bg-brand text-white on-dark",
  ink: "bg-ink text-white on-dark",
  tape: "bg-tape text-ink",
};

export function Section({
  id,
  tone = "paper",
  className = "",
  children,
  labelledBy,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`section-y relative ${toneClass[tone]} ${className}`}>
      {children}
    </section>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`tape reveal-tape ${className}`}>{children}</span>;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  lede,
  align = "left",
  className = "",
  dark,
}: {
  id?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  align?: "left" | "center";
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 id={id} className={`heading-lg ${eyebrow ? "mt-5" : ""}`}>
        {title}
      </h2>
      {lede ? <p className={`lede mt-5 ${dark ? "text-white/75" : "text-ink-60"}`}>{lede}</p> : null}
    </div>
  );
}
