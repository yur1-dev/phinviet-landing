"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Arrow, Facebook, Instagram, Mail, TikTok } from "./Icons";
import { SOCIALS } from "@/lib/menu";

const socials = [
  { href: SOCIALS.facebook, label: "Phin Viet Coffee", Icon: Facebook },
  { href: SOCIALS.instagram, label: "@phin.vietcoffee", Icon: Instagram },
  { href: SOCIALS.tiktok, label: "@phin.viet.coffee", Icon: TikTok },
  { href: SOCIALS.email, label: "phinviet2026@gmail.com", Icon: Mail },
];
const MAPS =
  "https://www.google.com/maps/search/?api=1&query=Phin+Viet+Coffee+Bocaue+Road+Tungkong+Mangga+San+Jose+del+Monte+Bulacan";
const delay = (s: number) => ({ animationDelay: `${s}s` });

/** Button that leans toward the cursor. */
function Magnetic({ className, onClick, children }: { className: string; onClick: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      onClick={onClick}
      className={`${className} transition-[transform,background-color,box-shadow] duration-300`}
      onMouseMove={(e) => {
        if (!matchMedia("(pointer:fine)").matches || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      }}
      onMouseLeave={() => ref.current && (ref.current.style.transform = "")}
    >
      {children}
    </button>
  );
}

/** Open / closed pill, computed in Manila time on the client. */
function useStatus() {
  const [s, setS] = useState({ open: true, text: "Open today · 11 AM – 11 PM" });
  useEffect(() => {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour")!.value) % 24;
    const m = Number(parts.find((p) => p.type === "minute")!.value);
    const mins = h * 60 + m;
    if (mins >= 11 * 60 && mins < 23 * 60) {
      const left = 23 * 60 - mins;
      setS({ open: true, text: left <= 60 ? `Open now · closes in ${left} min` : "Open now · until 11 PM" });
    } else setS({ open: false, text: "Closed · opens 11 AM" });
  }, []);
  return s;
}

/** Night storefront that you light up with a lantern cursor. */
function LanternWindow() {
  const win = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const el = win.current!;
    let px = 0.5, py = 0.55, tx = 0.5, ty = 0.55, active = false, t0 = performance.now(), raf = 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      active = true;
      setTouched(true);
    };
    const leave = () => { active = false; t0 = performance.now(); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);
    const loop = (now: number) => {
      if (!active && !still) {
        const t = (now - t0) / 1000;
        tx = 0.5 + Math.sin(t * 0.7) * 0.3;
        ty = 0.58 + Math.sin(t * 0.45 + 1) * 0.16;
      }
      px += (tx - px) * 0.12; py += (ty - py) * 0.12;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      if (img.current) img.current.style.transform = `translate(${(0.5 - px) * 14}px, ${(0.5 - py) * 14}px)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="rise relative justify-self-center max-lg:order-first max-lg:w-[min(290px,72%)] lg:w-[min(480px,100%)]" style={delay(0.22)}>
      <div
        ref={win}
        className="win relative aspect-[4/5] overflow-hidden rounded-[240px_240px_30px_30px] bg-[#0d0704] shadow-[0_60px_90px_-40px_rgba(31,17,9,.8),0_0_0_8px_var(--color-paper),0_0_0_9px_rgba(31,17,9,.12)]"
      >
        <div ref={img} className="absolute -inset-[4%] transition-transform duration-300 ease-out">
          <Image src="/img/storefront.jpg" alt="Phin Việt storefront at night" fill priority unoptimized sizes="100vw" className="object-cover object-[46%_50%]" />
        </div>
        <div className="win-dark absolute inset-0" />
        <div className="win-lamp pointer-events-none absolute rounded-full" />
        <div className={`pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-paper/15 px-4 py-2 text-[.76rem] font-medium text-ivory backdrop-blur-md transition-opacity duration-500 ${touched ? "opacity-0" : ""}`}>
          ✦ <span className="win-hint-d">Move your light over the shop</span>
        </div>
      </div>
      <svg viewBox="0 0 120 120" aria-hidden className="spin pointer-events-none absolute -right-5 top-[14%] size-[104px] max-lg:-right-3 max-lg:bottom-[10%] max-lg:top-auto max-lg:size-[76px]">
        <defs><path id="ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
        <circle cx="60" cy="60" r="58" fill="#1f1109" />
        <text fill="#f0c981" fontSize="10" fontWeight="600"><textPath href="#ring" textLength="272" lengthAdjust="spacing">SLOW DRIP · PHIN VIỆT · BULACAN · </textPath></text>
        <circle cx="60" cy="60" r="5" fill="#b4802a" />
      </svg>
      <div className="absolute -left-6 top-[42%] -rotate-[4deg] rounded-2xl bg-ink px-[18px] py-3.5 text-[.8rem] leading-snug text-ivory shadow-[0_20px_30px_-14px_rgba(0,0,0,.6)] max-lg:left-3 max-lg:top-[6%] max-lg:origin-top-left max-lg:scale-90">
        <b className="block text-[1.08rem] font-medium text-glow">Lanterns on,</b>every night.
      </div>
    </div>
  );
}

/** Layered background: warm gradient, fine lines, arch rings, glow, outlined wordmark. */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f9f3e7_0%,#f3e8d2_55%,#ecdcbc_100%)]" />
      <div className="orb absolute -right-[8%] top-[6%] size-[46vw] max-w-[760px] rounded-full bg-[radial-gradient(circle,rgba(240,201,129,.75),rgba(240,201,129,0)_68%)]" />
      <div className="orb2 absolute -left-[10%] bottom-[2%] size-[38vw] max-w-[620px] rounded-full bg-[radial-gradient(circle,rgba(110,53,17,.18),rgba(110,53,17,0)_70%)]" />
      {/* fine vertical lines, like a phin filter */}
      <div
        className="absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_80%_75%_at_70%_45%,#000_20%,transparent_85%)]"
        style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(110,53,17,.11) 0 1px, transparent 1px 84px)" }}
      />
      <div
        className="absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_45%,#000_10%,transparent_80%)]"
        style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(110,53,17,.08) 0 1px, transparent 1px 84px)" }}
      />
      {/* arch rings echoing the window */}
      <svg viewBox="0 0 900 900" className="absolute right-[-6%] top-[-4%] hidden h-[118%] w-auto lg:block">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${170 - i * 46},880 V${400} A${280 + i * 46},${280 + i * 46} 0 0 1 ${730 + i * 46},400 V880`} fill="none" stroke="#b4802a" strokeOpacity={0.3 - i * 0.055} strokeWidth="1.2" />
        ))}
      </svg>
      {/* outlined wordmark */}
      <div className="absolute inset-x-0 bottom-[3%] select-none whitespace-nowrap text-center text-[clamp(5rem,17vw,16rem)] font-semibold leading-none tracking-[-.04em] text-transparent [-webkit-text-stroke:1.2px_rgba(110,53,17,.10)]">
        PHIN VIỆT
      </div>
    </div>
  );
}

export default function Hero({ onOrder }: { onOrder: () => void }) {
  const status = useStatus();
  const btn = "inline-flex items-center gap-3 rounded-full bg-ink font-semibold text-ivory hover:bg-brown hover:shadow-[0_22px_36px_-16px_rgba(110,53,17,.8)]";

  return (
    <header id="top" className="relative flex min-h-screen flex-col overflow-hidden">
      <Backdrop />

      <nav className="relative z-10 flex items-center justify-between gap-4 px-[6vw] py-[22px]">
        <a href="#top" aria-label="Phin Việt home">
          <Image src="/img/logo.png" alt="Phin Việt" width={387} height={351} priority className="h-[52px] w-auto transition duration-500 hover:-rotate-[4deg] hover:scale-105 sm:h-[62px]" />
        </a>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 rounded-full bg-paper px-4 py-2.5 text-[.82rem] font-medium ring-1 ring-ink/10 max-lg:hidden">
            <i className={`size-[9px] rounded-full ${status.open ? "ping bg-[#3a9d5d]" : "bg-[#c0562f]"}`} />
            {status.text}
          </div>
          <Magnetic onClick={onOrder} className={`${btn} h-[46px] px-6 text-[.88rem]`}>Order Now</Magnetic>
        </div>
      </nav>

      <div className="relative z-10 grid flex-1 items-center gap-9 px-[6vw] pb-[4vh] pt-1 lg:grid-cols-[1.05fr_.95fr] lg:gap-[4vw]">
        <div>
          <p className="cap rise">Vietnamese Coffee &amp; Culture</p>
          <h1 className="rise mt-5 text-[clamp(3.2rem,7.6vw,7.4rem)] font-medium leading-[.94] tracking-[-.035em]" style={delay(0.1)}>
            <span className="font-normal italic text-gold">A little taste</span>
            <br />
            of <span className="text-brown">Vietnam</span>
            <span className="text-gold">.</span>
          </h1>
          <p className="rise mb-[34px] mt-7 max-w-[30ch] text-[1.15rem] leading-snug text-mute sm:text-[1.3rem]" style={delay(0.16)}>
            Slow-dripped coffee and street-food favorites, right here in Bulacan.
          </p>
          <div className="rise flex flex-wrap items-center gap-x-7 gap-y-5" style={delay(0.22)}>
            <Magnetic onClick={onOrder} className={`${btn} group h-14 px-8 text-[.98rem]`}>
              Order Now
              <Arrow className="size-[18px] transition duration-300 group-hover:translate-x-1.5" />
            </Magnetic>
            <div className="flex items-center gap-2.5">
              <span className="mr-2 h-7 w-px bg-ink/15 max-sm:hidden" />
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener"
                  aria-label={label}
                  className="group/s relative grid size-[50px] place-items-center rounded-full ring-[1.5px] ring-ink/30 transition duration-300 hover:-translate-y-1 hover:bg-ink hover:text-ivory"
                >
                  <Icon className="size-5" />
                  <span className="pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 translate-y-1.5 whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-[.74rem] font-medium text-ivory opacity-0 transition duration-200 group-hover/s:translate-y-0 group-hover/s:opacity-100">
                    {label}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
        <LanternWindow />
      </div>

      <div className="rise relative z-10 mx-[6vw] mb-7 grid overflow-hidden rounded-3xl bg-paper/90 shadow-[0_24px_50px_-28px_rgba(80,40,10,.55)] ring-1 ring-ink/10 backdrop-blur-md max-sm:grid-cols-1 sm:grid-cols-3" style={delay(0.48)}>
        {[
          { k: "Open daily", v: "11:00 AM – 11:00 PM", href: undefined as string | undefined },
          { k: "Find us", v: "Bocaue Road, Tungkong Mangga, SJDM, Bulacan ↗", href: MAPS },
          { k: "Call", v: "0910 627 6906", href: "tel:+639106276906" },
        ].map(({ k, v, href }, i) => {
          const cls = `block px-7 py-5 transition hover:bg-sand/60 max-sm:border-t max-sm:border-ink/10 max-sm:first:border-t-0 ${i ? "sm:border-l sm:border-ink/10" : ""}`;
          const inner = (
            <>
              <small className="cap mb-1.5 block !text-brown">{k}</small>
              <span className="text-[1.08rem] font-medium leading-snug text-ink">{v}</span>
            </>
          );
          return href ? (
            <a key={k} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener" className={cls}>{inner}</a>
          ) : (
            <div key={k} className={cls}>{inner}</div>
          );
        })}
      </div>
    </header>
  );
}
