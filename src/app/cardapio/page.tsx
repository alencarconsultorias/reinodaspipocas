"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";

const WHATSAPP_NUMBER = "5512988958766";

type Size = { label: string; price: number };

type Flavor = {
  id: string;
  emoji: string;
  name: string;
  description: string;
};

type FlavorGroup = { title: string; flavors: Flavor[] };

type CartItem = {
  size: Size;
  flavor: Flavor;
  key: string;
  qty: number;
};

const SIZES: Size[] = [
  { label: "P", price: 10 },
  { label: "M", price: 15 },
  { label: "G", price: 20 },
  { label: "GG", price: 25 },
];

const FLAVOR_GROUPS: FlavorGroup[] = [
  {
    title: "Salgados",
    flavors: [
      { id: "pipoca-simples", emoji: "🍿", name: "Pipoca Simples", description: "A clássica salgada, feita na hora." },
      { id: "pipoca-queijo", emoji: "🧀", name: "Pipoca com Queijo", description: "Crocante e coberta com queijo." },
      { id: "batata", emoji: "🥔", name: "Batata", description: "Sequinha, com o tempero da casa." },
    ],
  },
  {
    title: "Doces",
    flavors: [
      { id: "doce-vermelha", emoji: "❤️", name: "Pipoca Doce Vermelha", description: "A tradicional pipoca doce caramelizada." },
      { id: "chocolate-ao-leite", emoji: "🍫", name: "Chocolate ao Leite", description: "Coberta com chocolate ao leite." },
      { id: "chocolate-branco", emoji: "🤍", name: "Chocolate Branco", description: "Coberta com chocolate branco." },
      { id: "chocolate-mista", emoji: "🍫", name: "Chocolate Misto", description: "Ao leite + branco na mesma embalagem." },
    ],
  },
];

const ALL_FLAVORS = FLAVOR_GROUPS.flatMap((g) => g.flavors);

const paymentMethods = [
  { id: "pix", label: "PIX", icon: "💠" },
  { id: "credito", label: "Crédito", icon: "💳" },
  { id: "debito", label: "Débito", icon: "💳" },
  { id: "dinheiro", label: "Dinheiro", icon: "💵" },
];

function fmt(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function itemKey(sizeLabel: string, flavorId: string) {
  return `${sizeLabel}|${flavorId}`;
}

const WhatsAppSVG = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

export default function CardapioPage() {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [payment, setPayment] = useState("");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const cartItems: CartItem[] = [];
  for (const size of SIZES) {
    for (const flavor of ALL_FLAVORS) {
      const key = itemKey(size.label, flavor.id);
      const qty = quantities[key] ?? 0;
      if (qty > 0) cartItems.push({ size, flavor, key, qty });
    }
  }

  const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const total = cartItems.reduce((sum, item) => sum + item.size.price * item.qty, 0);

  function countForSize(sizeLabel: string) {
    return cartItems.filter((i) => i.size.label === sizeLabel).reduce((sum, i) => sum + i.qty, 0);
  }

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  function change(key: string, delta: number) {
    setQuantities((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] ?? 0) + delta),
    }));
  }

  function buildMessage() {
    const lines = [
      "🍿 *Novo Pedido — Reino das Pipocas*",
      "",
      "*Itens:*",
      ...cartItems.map(
        (item) => `• ${item.qty}x ${item.flavor.name} (${item.size.label}) — ${fmt(item.size.price * item.qty)}`
      ),
      "",
      `*Total: ${fmt(total)}*`,
      `*Pagamento:* ${paymentMethods.find((m) => m.id === payment)?.label ?? payment}`,
    ];
    if (name.trim()) lines.push(`*Nome:* ${name.trim()}`);
    if (notes.trim()) lines.push(`*Observações:* ${notes.trim()}`);
    return lines.join("\n");
  }

  function handleSend() {
    if (cartItems.length === 0) { setError("Selecione pelo menos um item."); return; }
    if (!payment) { setError("Escolha uma forma de pagamento."); return; }
    setError("");
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage())}`, "_blank");
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col">
      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-amber-900 shadow-lg">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🍿</span>
            <span className="text-white font-bold text-base leading-tight">
              Reino das <span className="text-amber-300">Pipocas</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {totalItems > 0 && (
              <button
                onClick={() => setDrawerOpen(true)}
                className="relative flex items-center justify-center w-10 h-10 rounded-full bg-amber-400 text-amber-900"
                aria-label="Ver carrinho"
              >
                <span className="text-lg">🛒</span>
                <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              </button>
            )}
            <Link
              href="/"
              className="text-amber-200 text-sm font-medium hover:text-white transition-colors"
            >
              ← Voltar
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero strip ── */}
      <div className="mt-14 bg-amber-900 px-4 pt-5 pb-6 text-center">
        <h1 className="text-2xl font-black text-white mb-1">Cardápio</h1>
        <p className="text-amber-200/70 text-sm">
          1. Escolha o tamanho · 2. Escolha os sabores
        </p>
      </div>

      {/* ── Order builder ── */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-3 py-4 pb-36 space-y-4">
        {/* Step 1: size */}
        <section className="bg-white rounded-2xl shadow-sm p-4">
          <h2 className="text-sm font-black text-stone-800 mb-3">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-white text-xs mr-2">1</span>
            Escolha o tamanho
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {SIZES.map((size) => {
              const selected = selectedSize?.label === size.label;
              const count = countForSize(size.label);
              return (
                <button
                  key={size.label}
                  onClick={() => setSelectedSize(size)}
                  className={`relative flex flex-col items-center justify-center py-3 rounded-xl border-2 transition-all touch-manipulation ${
                    selected
                      ? "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-200"
                      : "border-stone-200 bg-white text-stone-700 active:border-amber-300"
                  }`}
                  aria-pressed={selected}
                >
                  <span className="text-xl font-black leading-none">{size.label}</span>
                  <span className={`text-xs font-bold mt-1 ${selected ? "text-white/90" : "text-amber-700"}`}>
                    {fmt(size.price)}
                  </span>
                  {count > 0 && (
                    <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: flavors */}
        <section className={`bg-white rounded-2xl shadow-sm p-4 transition-opacity ${selectedSize ? "" : "opacity-50"}`}>
          <h2 className="text-sm font-black text-stone-800 mb-1">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-white text-xs mr-2">2</span>
            Escolha os sabores
          </h2>
          <p className="text-xs text-stone-400 mb-3 ml-8">
            {selectedSize
              ? <>Tamanho <span className="font-bold text-amber-700">{selectedSize.label}</span> · {fmt(selectedSize.price)} cada</>
              : "Selecione um tamanho acima para adicionar sabores"}
          </p>

          {FLAVOR_GROUPS.map((group) => (
            <div key={group.title} className="mt-3 first-of-type:mt-0">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wide mb-2">
                {group.title}
              </p>
              <div className="divide-y divide-stone-100">
                {group.flavors.map((flavor) => {
                  const key = selectedSize ? itemKey(selectedSize.label, flavor.id) : "";
                  const qty = selectedSize ? (quantities[key] ?? 0) : 0;
                  return (
                    <div key={flavor.id} className="flex items-center gap-3 py-2.5">
                      <span className="text-2xl w-9 text-center shrink-0 select-none">{flavor.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-stone-800 leading-tight">{flavor.name}</p>
                        <p className="text-xs text-stone-400 leading-snug">{flavor.description}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {qty > 0 && (
                          <>
                            <button
                              onClick={() => change(key, -1)}
                              className="w-9 h-9 rounded-full bg-amber-100 active:bg-amber-200 text-amber-900 font-black text-lg flex items-center justify-center transition-colors touch-manipulation"
                              aria-label={`Remover ${flavor.name}`}
                            >
                              −
                            </button>
                            <span className="w-6 text-center font-black text-stone-800 text-base tabular-nums">
                              {qty}
                            </span>
                          </>
                        )}
                        <button
                          onClick={() => selectedSize && change(key, 1)}
                          disabled={!selectedSize}
                          className="w-9 h-9 rounded-full bg-amber-500 active:bg-amber-600 disabled:bg-stone-300 text-white font-black text-xl flex items-center justify-center transition-colors touch-manipulation shadow-sm"
                          aria-label={`Adicionar ${flavor.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {totalItems === 0 && (
          <p className="text-center text-stone-400 text-sm pt-2">
            Escolha um tamanho e depois os sabores para montar seu pedido 👆
          </p>
        )}
      </main>

      {/* ── Sticky checkout bar ── */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 px-4 py-3 bg-white border-t border-stone-100 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] transition-transform duration-300 ${totalItems > 0 ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setDrawerOpen(true)}
            className="w-full flex items-center justify-between bg-green-500 active:bg-green-600 text-white font-bold px-5 py-4 rounded-2xl transition-colors touch-manipulation shadow-lg shadow-green-500/30"
          >
            <div className="flex items-center gap-2">
              <span className="bg-white/25 text-white text-sm font-black w-7 h-7 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
              <span className="text-base">Ver pedido</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-black">{fmt(total)}</span>
              <span className="text-white/70">›</span>
            </div>
          </button>
        </div>
      </div>

      {/* ── Bottom drawer overlay ── */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* ── Bottom drawer ── */}
      <div
        ref={drawerRef}
        className={`fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out max-h-[90dvh] flex flex-col ${drawerOpen ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex flex-col items-center pt-3 pb-2 shrink-0">
          <div className="w-10 h-1 bg-stone-200 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 pb-3 shrink-0">
          <h2 className="text-lg font-black text-stone-800">Resumo do Pedido</h2>
          <button
            onClick={() => setDrawerOpen(false)}
            className="w-8 h-8 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center text-lg font-bold active:bg-stone-200"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 pb-6 space-y-5">
          {/* Items */}
          <div className="bg-stone-50 rounded-2xl p-4 space-y-3">
            {cartItems.map((item) => (
              <div key={item.key} className="flex items-center gap-3">
                <span className="text-2xl w-8 text-center">{item.flavor.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-stone-700">
                    {item.flavor.name}
                    <span className="text-stone-400 font-normal ml-1">({item.size.label})</span>
                  </p>
                  <p className="text-xs text-stone-400">{item.qty}x · {fmt(item.size.price)} cada</p>
                </div>
                <span className="font-black text-stone-800">{fmt(item.size.price * item.qty)}</span>
              </div>
            ))}
            <div className="border-t border-stone-200 pt-3 flex items-center justify-between">
              <span className="font-bold text-stone-600 text-sm">Total</span>
              <span className="font-black text-amber-700 text-xl">{fmt(total)}</span>
            </div>
          </div>

          {/* Payment */}
          <div>
            <h3 className="text-sm font-bold text-stone-700 mb-2">Forma de Pagamento</h3>
            <div className="grid grid-cols-2 gap-2">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPayment(method.id)}
                  className={`flex items-center gap-2 px-4 py-3.5 rounded-xl border-2 text-sm font-semibold transition-all touch-manipulation ${payment === method.id
                    ? "border-amber-500 bg-amber-50 text-amber-900"
                    : "border-stone-200 bg-white text-stone-500 active:border-amber-300"
                    }`}
                >
                  <span className="text-lg">{method.icon}</span>
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-sm font-bold text-stone-700 block mb-1.5">
              Seu nome{" "}
              <span className="font-normal text-stone-400">(opcional)</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: João Silva"
              className="w-full border-2 border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-700 placeholder-stone-300 focus:outline-none focus:border-amber-400 transition-colors bg-white"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-bold text-stone-700 block mb-1.5">
              Observações{" "}
              <span className="font-normal text-stone-400">(opcional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Endereço de entrega, sem sal, troco para..."
              rows={3}
              className="w-full border-2 border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-700 placeholder-stone-300 focus:outline-none focus:border-amber-400 transition-colors resize-none bg-white"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-red-500 text-sm font-semibold text-center bg-red-50 py-3 rounded-xl">
              {error}
            </p>
          )}

          {/* Send button */}
          <button
            onClick={handleSend}
            className="w-full flex items-center justify-center gap-3 bg-green-500 active:bg-green-600 text-white font-bold text-base px-6 py-4 rounded-2xl transition-colors touch-manipulation shadow-lg shadow-green-500/20"
          >
            <WhatsAppSVG className="w-5 h-5" />
            Enviar Pedido pelo WhatsApp
          </button>

          <p className="text-stone-400 text-xs text-center -mt-2 pb-2">
            Você será redirecionado para o WhatsApp com o resumo do pedido.
          </p>
        </div>
      </div>
    </div>
  );
}
