"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Close, Search, Up } from "./Icons";
import { drinks, food, norm, slug, SOCIALS } from "@/lib/menu";

type Size = "M" | "L";
type Line = { name: string; sub: string; price: number; qty: number };

const money = (n: number) => "₱" + n.toLocaleString("en-PH");

function Hl({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = norm(text).indexOf(norm(q));
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-gold/30 px-px text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

const Peso = () => <span className="mr-0.5 align-[.2em] text-[.62em] font-semibold opacity-70">₱</span>;
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="size-5"><path d="M12 5v14M5 12h14" /></svg>
);

function AddButton({ qty, onAdd, label, small }: { qty: number; onAdd: () => void; label: string; small?: boolean }) {
  return (
    <button
      onClick={onAdd}
      aria-label={`Add ${label}`}
      className={`relative grid shrink-0 place-items-center rounded-full transition duration-300 ease-soft hover:rotate-90 hover:scale-110 hover:bg-ink hover:text-ivory active:scale-95 ${
        small ? "size-10 bg-sand" : "absolute bottom-3.5 right-3.5 size-12 bg-ivory shadow-[0_12px_24px_-8px_rgba(0,0,0,.5)] max-lg:bottom-2.5 max-lg:right-2.5 max-lg:size-[42px]"
      }`}
    >
      <Plus />
      {qty > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid h-[22px] min-w-[22px] place-items-center rounded-full bg-brown px-1.5 text-[.72rem] font-semibold text-ivory">{qty}</span>
      )}
    </button>
  );
}

export default function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [size, setSize] = useState<Size>("M");
  const [active, setActive] = useState("s-food");
  const [showTop, setShowTop] = useState(false);
  const [flipKey, setFlipKey] = useState(0);
  const [order, setOrder] = useState<Record<string, Line>>({});
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState("");
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pillRow = useRef<HTMLDivElement>(null);

  const query = q.trim();
  const match = useCallback((s: string) => !query || norm(s).includes(norm(query)), [query]);
  const foodF = useMemo(() => food.filter((x) => match(`${x.en} ${x.vn} ${x.d} food`)), [match]);
  const groups = useMemo(
    () =>
      drinks
        .map((g) => ({ ...g, items: g.items.filter((i) => match(`${i.n} ${i.s} ${g.t} drink`) || match(g.t)) }))
        .filter((g) => g.items.length),
    [match],
  );
  const total = foodF.length + groups.reduce((a, g) => a + g.items.length, 0);

  const lines = Object.entries(order);
  const count = lines.reduce((a, [, l]) => a + l.qty, 0);
  const sum = lines.reduce((a, [, l]) => a + l.qty * l.price, 0);

  const add = (key: string, l: Omit<Line, "qty">) =>
    setOrder((o) => ({ ...o, [key]: { ...l, qty: (o[key]?.qty ?? 0) + 1 } }));
  const step = (key: string, d: 1 | -1) =>
    setOrder((o) => {
      const next = { ...o };
      const qty = (next[key]?.qty ?? 0) + d;
      if (qty <= 0) delete next[key];
      else next[key] = { ...next[key], qty };
      return next;
    });
  useEffect(() => {
    if (sheet && count === 0) setSheet(false);
  }, [sheet, count]);

  const say = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 3200);
  };
  const orderText = () =>
    `Hi Phin Việt! I'd like to order:\n${lines.map(([, l]) => `• ${l.qty}× ${l.name} (${l.sub}) — ${money(l.qty * l.price)}`).join("\n")}\nTotal: ${money(sum)}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(orderText()); } catch { /* ignore */ }
  };

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el && body.current) body.current.scrollTo({ top: el.offsetTop - 14, behavior: "smooth" });
  };
  const onScroll = () => {
    const b = body.current;
    if (!b) return;
    setShowTop(b.scrollTop > 700);
    const top = b.getBoundingClientRect().top;
    const ids = [...(foodF.length ? ["s-food"] : []), ...groups.map((g) => `d-${slug(g.t)}`)];
    let cur = ids[0];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < top + 170) cur = id;
    }
    if (cur) setActive(cur);
  };

  useEffect(() => {
    const el = pillRow.current?.querySelector<HTMLElement>(`[data-t="${active}"]`);
    if (el && innerWidth <= 1024) el.scrollIntoView({ inline: "center", block: "nearest" });
  }, [active]);
  useEffect(() => { if (open) body.current?.scrollTo({ top: 0 }); }, [open]);
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
    setActive(foodF.length ? "s-food" : groups[0] ? `d-${slug(groups[0].t)}` : "");
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (sheet) setSheet(false);
        else if (document.activeElement === input.current && q) setQ("");
        else onClose();
      }
      if (e.key === "/" && document.activeElement !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, q, sheet, onClose]);

  const pickSize = (s: Size) => {
    if (s === size) return;
    setSize(s);
    setFlipKey((k) => k + 1);
  };

  const navItems = [
    { id: "s-food", label: "Food", count: foodF.length },
    ...drinks.map((g) => ({ id: `d-${slug(g.t)}`, label: g.t, count: groups.find((x) => x.t === g.t)?.items.length ?? 0 })),
  ];
  const capCls = "cap mb-2.5 block text-[.62rem] max-lg:hidden";

  return (
    <section
      aria-label="Menu"
      aria-hidden={!open}
      className={`menu-panel menu-bg fixed inset-0 z-50 flex flex-col ${open ? "open" : ""}`}
    >
      {/* top bar */}
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-ink/10 px-[5vw] py-3 lg:gap-6 lg:px-[4vw]">
        <Image src="/img/logo.png" alt="Phin Việt" width={387} height={351} className="h-10 w-auto lg:h-12" />
        <label className="relative w-full max-w-[560px] justify-self-center">
          <Search className="pointer-events-none absolute left-[18px] top-1/2 size-[18px] -translate-y-1/2 text-mute" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            autoComplete="off"
            placeholder="Search pho, matcha, egg coffee…"
            className="h-[50px] w-full rounded-full bg-paper pl-12 pr-16 text-[.98rem] outline-none ring-1 ring-ink/10 transition placeholder:text-[#a8977f] focus:shadow-[0_10px_30px_-16px_rgba(110,53,17,.6)] focus:ring-[1.5px] focus:ring-brown"
          />
          {q ? (
            <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} aria-label="Clear search" className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-sand">
              <Close className="size-3" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-ink/10 px-2 py-0.5 text-[.72rem] font-semibold text-mute lg:block">/</kbd>
          )}
        </label>
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="flex h-[46px] items-center justify-center gap-2.5 rounded-full text-[.88rem] font-semibold ring-[1.5px] ring-ink transition hover:bg-ink hover:text-ivory max-lg:w-[46px] lg:px-[22px]"
        >
          <span className="max-lg:hidden">Close</span>
          <Close className="size-3.5" />
        </button>
      </div>

      <div className="grid min-h-0 flex-1 max-lg:grid-rows-[auto_1fr] lg:grid-cols-[250px_1fr]">
        {/* side / pills */}
        <aside
          ref={pillRow}
          className="no-scrollbar flex overflow-y-auto border-ink/10 max-lg:items-center max-lg:gap-2 max-lg:overflow-x-auto max-lg:border-b max-lg:px-[5vw] max-lg:py-3 lg:flex-col lg:border-r lg:py-8 lg:pl-[4vw]"
        >
          <span className={capCls}>Menu</span>
          {navItems.map((n, i) => (
            <div key={n.id} className="contents">
              {i === 1 && (
                <>
                  <div className="h-5 max-lg:hidden" />
                  <span className={capCls}>Drinks</span>
                </>
              )}
              <button
                data-t={n.id}
                disabled={!n.count}
                onClick={() => scrollToId(n.id)}
                className={[
                  "relative flex shrink-0 items-center justify-between transition",
                  "max-lg:gap-2 max-lg:rounded-full max-lg:px-4 max-lg:py-2.5 max-lg:text-[.84rem] max-lg:font-semibold max-lg:ring-1 max-lg:ring-ink/10",
                  "lg:w-[calc(100%-18px)] lg:py-[9px] lg:text-left lg:text-[1.18rem] lg:font-medium",
                  !n.count ? "pointer-events-none opacity-30" : "",
                  active === n.id ? "max-lg:bg-ink max-lg:text-ivory max-lg:ring-0 lg:translate-x-3 lg:font-semibold lg:text-brown" : "text-mute hover:text-ink lg:hover:translate-x-1",
                ].join(" ")}
              >
                {active === n.id && <span className="absolute -left-3 top-1/2 size-[7px] -translate-y-1/2 rounded-full bg-gold max-lg:hidden" />}
                {n.label}
                <em className="text-[.7rem] not-italic opacity-60 max-lg:hidden">{n.count}</em>
              </button>
            </div>
          ))}

          <div className="mt-auto pr-[18px] pt-6 max-lg:ml-auto max-lg:w-[116px] max-lg:shrink-0 max-lg:pr-0 max-lg:pt-0">
            <span className={capCls}>Show prices</span>
            <div className="relative grid grid-cols-2 rounded-full bg-sand p-1">
              <i className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-[400ms] ease-soft ${size === "L" ? "translate-x-full" : ""}`} />
              {(["M", "L"] as Size[]).map((s) => (
                <button key={s} onClick={() => pickSize(s)} className={`relative z-10 h-[38px] text-[.8rem] font-semibold transition max-lg:h-[34px] ${size === s ? "text-ivory" : "text-mute"}`}>
                  <span className="max-lg:hidden">{s === "M" ? "Medium" : "Large"}</span>
                  <span className="lg:hidden">{s}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* content */}
        <div className="relative flex min-h-0 min-w-0">
          <div ref={body} onScroll={onScroll} className="flex-1 scroll-smooth overflow-y-auto px-[5vw] pb-40 lg:pl-[4vw] lg:pr-[4.5vw]">
            <div className="max-w-[1080px]">
              {foodF.length > 0 && (
                <section id="s-food" className="pt-[52px]">
                  <p className="cap">From the kitchen</p>
                  <h2 className="mb-8 mt-2.5 text-[clamp(3rem,5.4vw,5rem)] font-medium leading-[.95] tracking-[-.03em]">Food</h2>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 md:gap-y-9">
                    {foodF.map((f, i) => {
                      const key = `f:${f.img}`;
                      return (
                        <article key={f.img} className="rise group" style={{ animationDelay: `${i * 0.05}s` }}>
                          <div className="relative aspect-square overflow-hidden rounded-3xl bg-sand shadow-[0_22px_40px_-28px_rgba(80,40,10,.7)] transition-shadow duration-500 group-hover:shadow-[0_34px_50px_-26px_rgba(80,40,10,.8)]">
                            <Image src={`/img/${f.img}.jpg`} alt={f.en} width={800} height={800} className="size-full object-cover transition duration-1000 ease-soft group-hover:scale-[1.06]" />
                            <AddButton qty={order[key]?.qty ?? 0} label={f.en} onAdd={() => add(key, { name: f.en, sub: f.vn, price: f.p })} />
                          </div>
                          <span className="mt-4 block text-[1.05rem] italic text-gold"><Hl text={f.vn} q={query} /></span>
                          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3.5">
                            <h3 className="text-[1.2rem] font-medium leading-[1.08] tracking-tight md:text-[1.55rem]"><Hl text={f.en} q={query} /></h3>
                            <span className="whitespace-nowrap text-[1.15rem] font-medium text-brown md:text-[1.5rem]"><Peso />{f.p}</span>
                          </div>
                          <p className="mt-2 text-[.9rem] leading-relaxed text-mute max-sm:hidden"><Hl text={f.d} q={query} /></p>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {groups.length > 0 && (
                <div id="s-drinks" className="pt-[52px]">
                  <p className="cap">From the bar</p>
                  <h2 className="mt-2.5 text-[clamp(3rem,5.4vw,5rem)] font-medium leading-[.95] tracking-[-.03em]">
                    Drinks <em className="font-normal text-brown">&amp; more</em>
                  </h2>
                </div>
              )}

              {groups.map((g) => (
                <section key={g.t} id={`d-${slug(g.t)}`} className="pt-[58px]">
                  <div className="mb-1.5 flex items-center gap-5">
                    <div className="h-[88px] w-16 shrink-0 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#fbf0d8] to-[#ecd8ad] ring-1 ring-brown/10">
                      <Image src={`/img/${g.img}.jpg`} alt="" width={200} height={300} className="size-full object-cover" />
                    </div>
                    <h3 className="text-[clamp(2.1rem,3.6vw,3rem)] font-medium leading-none tracking-[-.025em]"><Hl text={g.t} q={query} /></h3>
                    <span className="h-px flex-1 bg-ink/10" />
                  </div>
                  <div className="grid lg:grid-cols-2 lg:gap-x-[60px]">
                    {g.items.map((d) => {
                      const useL = size === "L" && !!d.l;
                      const price = useL ? d.l! : d.m;
                      const sz = useL ? "L" : "M";
                      const key = `d:${g.t}:${d.n}:${sz}`;
                      return (
                        <div key={d.n} className="flex items-center gap-3.5 border-b border-ink/10 py-4 transition-[padding] duration-300 ease-soft hover:pl-2.5">
                          <div className="min-w-0 flex-1">
                            <b className="block text-[1.38rem] font-medium leading-[1.1] tracking-tight">
                              <Hl text={d.n} q={query} />
                              {d.tag && <span className="relative -top-0.5 ml-2.5 rounded-full bg-brown px-[9px] py-1 align-middle text-[.56rem] font-semibold uppercase tracking-[.18em] text-ivory">{d.tag}</span>}
                            </b>
                            <small className="mt-[3px] block text-[.82rem] text-mute"><Hl text={d.s} q={query} /></small>
                          </div>
                          <div key={flipKey} className={`${flipKey ? "flip" : ""} whitespace-nowrap text-right text-[1.38rem] font-medium text-brown`}>
                            <Peso />{price}
                            {size === "L" && !d.l && <small className="block text-[.6rem] uppercase tracking-[.14em] text-mute">M only</small>}
                          </div>
                          <AddButton small qty={order[key]?.qty ?? 0} label={d.n} onAdd={() => add(key, { name: d.n, sub: `${g.t} · ${sz === "L" ? "Large" : "Medium"}`, price })} />
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}

              {total === 0 && (
                <div className="py-28 text-center">
                  <b className="block text-[2.8rem] font-medium tracking-tight">Nothing found</b>
                  <p className="mb-6 mt-2 text-mute">We couldn’t find “{query}”. Try “pho”, “matcha” or “coffee”.</p>
                  <button onClick={() => setQ("")} className="h-[46px] rounded-full bg-ink px-6 text-[.88rem] font-semibold text-ivory">Clear search</button>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => body.current?.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className={`absolute bottom-24 right-6 grid size-[50px] place-items-center rounded-full bg-paper shadow-[0_14px_24px_-10px_rgba(0,0,0,.35)] ring-1 ring-ink/10 transition duration-300 ${showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3.5 opacity-0"}`}
          >
            <Up className="size-[18px]" />
          </button>

          {/* order tray */}
          <div className={`absolute bottom-5 left-1/2 z-[6] flex -translate-x-1/2 items-center gap-4 whitespace-nowrap rounded-full bg-ink py-3 pl-7 pr-3 text-ivory shadow-[0_30px_60px_-14px_rgba(0,0,0,.65),0_0_0_1.5px_rgba(240,201,129,.55)] transition-transform duration-500 ease-soft ${count && !sheet ? "translate-y-0" : "translate-y-[160%]"}`}>
            <span className="flex items-center gap-3 text-[1rem]">
              <i className="grid size-8 place-items-center rounded-full bg-glow text-[.85rem] font-bold not-italic text-ink">{count}</i>
              {count === 1 ? "item" : "items"}
              <b className="text-[1.25rem] font-semibold text-glow">{money(sum)}</b>
            </span>
            <button onClick={() => setSheet(true)} className="h-[50px] rounded-full bg-glow px-7 text-[.95rem] font-bold text-ink transition hover:bg-ivory">View order →</button>
          </div>

          {/* order sheet */}
          <div onClick={() => setSheet(false)} className={`absolute inset-0 z-[7] bg-ink/45 transition-opacity duration-300 ${sheet ? "opacity-100" : "pointer-events-none opacity-0"}`} />
          <aside aria-label="Your order" className={`absolute inset-y-0 right-0 z-[8] flex w-[min(460px,100%)] flex-col bg-paper shadow-[-30px_0_60px_-30px_rgba(0,0,0,.4)] transition-transform duration-[600ms] ease-[cubic-bezier(.76,0,.2,1)] ${sheet ? "translate-x-0" : "translate-x-[104%]"}`}>
            <div className="flex items-center justify-between bg-ink px-7 pb-5 pt-7 text-ivory">
              <div><p className="cap !text-glow">Almost there</p><h4 className="mt-1 text-[2.1rem] font-medium leading-none tracking-tight">Your order</h4></div>
              <button onClick={() => setSheet(false)} aria-label="Close order" className="grid size-[44px] place-items-center rounded-full ring-[1.5px] ring-ivory/60 transition hover:bg-ivory hover:text-ink"><Close className="size-3.5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-7 py-1.5">
              {lines.length === 0 && <div className="py-16 text-center text-mute">Your order is empty.<br />Tap + on any item to add it.</div>}
              {lines.map(([key, l]) => (
                <div key={key} className="my-3 flex items-center gap-3.5 rounded-2xl bg-ivory p-4 ring-1 ring-ink/10">
                  <div className="min-w-0 flex-1">
                    <b className="block text-[1.15rem] font-medium leading-tight">{l.name}</b>
                    <small className="text-[.76rem] text-mute">{l.sub}</small>
                  </div>
                  <div className="flex items-center gap-0.5 rounded-full bg-sand p-[3px]">
                    <button onClick={() => step(key, -1)} aria-label="Less" className="size-[30px] rounded-full text-[1.1rem] font-semibold transition hover:bg-ink hover:text-ivory">−</button>
                    <span className="min-w-6 text-center text-[.9rem] font-semibold">{l.qty}</span>
                    <button onClick={() => step(key, 1)} aria-label="More" className="size-[30px] rounded-full text-[1.1rem] font-semibold transition hover:bg-ink hover:text-ivory">+</button>
                  </div>
                  <div className="min-w-16 text-right text-[1.1rem] font-medium text-brown">{money(l.qty * l.price)}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-ink/10 bg-ivory px-7 pb-7 pt-[22px]">
              <div className="mb-[18px] flex items-baseline justify-between">
                <span>Total</span>
                <b className="text-[2.2rem] font-medium tracking-tight text-brown">{money(sum)}</b>
              </div>
              <a
                href={SOCIALS.facebook}
                target="_blank"
                rel="noopener"
                onClick={() => { copy(); say("Order copied — paste it in our message"); }}
                className="flex h-[54px] w-full items-center justify-center rounded-full bg-ink font-semibold text-ivory transition hover:bg-brown"
              >
                Copy order &amp; message us
              </a>
              <button onClick={async () => { await copy(); say("Order copied to clipboard"); }} className="mt-2.5 h-[54px] w-full rounded-full bg-sand font-semibold transition hover:bg-ink hover:text-ivory">Just copy my order</button>
              <p className="mt-3.5 text-center text-[.76rem] leading-snug text-mute">We’ll open our Facebook page — paste your order into the message.</p>
            </div>
          </aside>
        </div>
      </div>

      <div className={`fixed left-1/2 top-[22px] z-[90] -translate-x-1/2 rounded-full bg-ink px-6 py-3.5 text-[.9rem] font-medium text-ivory shadow-[0_20px_40px_-12px_rgba(0,0,0,.5)] transition-transform duration-500 ease-soft ${toast ? "translate-y-0" : "-translate-y-[250%]"}`}>
        {toast}
      </div>
    </section>
  );
}
