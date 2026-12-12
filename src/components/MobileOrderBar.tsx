"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Barra fixa no rodapé (só no celular) que aparece depois que o usuário rola
// além do hero, mantendo o catálogo digital sempre a um toque.
export default function MobileOrderBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`sm:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur border-t border-stone-200 shadow-[0_-4px_24px_rgba(0,0,0,0.1)] transition-transform duration-300 ${visible ? "translate-y-0" : "translate-y-full"}`}
    >
      <Link
        href="/cardapio"
        className="flex items-center justify-between w-full bg-green-500 active:bg-green-600 text-white font-bold px-5 py-3.5 rounded-2xl shadow-lg shadow-green-500/30 touch-manipulation"
      >
        <span className="flex items-center gap-2">
          <span className="text-xl">📲</span>
          <span className="leading-tight text-left">
            <span className="block text-[11px] font-semibold text-white/80 uppercase tracking-wide">Catálogo Digital</span>
            <span className="block text-base font-black">Peça agora</span>
          </span>
        </span>
        <span className="text-sm font-bold bg-white/20 rounded-full px-3 py-1">a partir de R$10 →</span>
      </Link>
    </div>
  );
}
