"use client";

import Link from "next/link";
import { useEffect } from "react";
import { telHref, site } from "@/config/site";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="bg-paper">
      <div className="container-x py-20 sm:py-28">
        <p className="tape">Beklenmeyen hata</p>
        <h1 className="display-lg mt-5 max-w-3xl">Bir şeyler ters gitti.</h1>
        <p className="lede mt-5 max-w-xl text-ink-60">
          Sayfayı yeniden yüklemeyi deneyin. Acele bir işiniz varsa bizi doğrudan arayın: {site.phone.display}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="btn btn-primary">
            Yeniden dene
          </button>
          <a href={telHref} className="btn btn-ghost">
            Hemen arayın
          </a>
          <Link href="/" className="btn btn-ghost">
            Ana sayfa
          </Link>
        </div>
      </div>
    </section>
  );
}
