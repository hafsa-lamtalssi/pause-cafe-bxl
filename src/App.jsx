import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Guide from "./Guide.jsx";
import { cafes } from "./cafes.js";

gsap.registerPlugin(ScrollTrigger);

const img = (name) => `${import.meta.env.BASE_URL}img/${name}`;
const FRAMES = 121;
const count = (tag) => cafes.filter((c) => c.tags.includes(tag)).length;

const ENVIES = [
  { tag: "terrasse", kicker: "Terrasse", label: "Au soleil", desc: "Pour les jours où Bruxelles sort le soleil." },
  { tag: "torref", kicker: "Torréfié ici", label: "Grillé sur place", desc: "Le café torréfié par ceux qui le servent." },
  { tag: "laptop", kicker: "Laptop", label: "Pour travailler", desc: "Une table, de la place, personne ne vous presse." },
  { tag: "original", kicker: "Original", label: "Pas comme ailleurs", desc: "Vinyles, décor d'horreur, espresso du monde." },
];

const Arrow = ({ className = "" }) => (
  <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function App() {
  const root = useRef(null);
  const lenisRef = useRef(null);
  const [tags, setTags] = useState([]);

  const goTo = (target) => {
    if (lenisRef.current) lenisRef.current.scrollTo(target, { offset: -20 });
    else document.querySelector(target)?.scrollIntoView();
  };

  const pickEnvie = (tag) => {
    setTags([tag]);
    goTo("#carte");
  };

  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const etatRef = useRef({ frame: 0 });

  // Grains supplémentaires qui s'éparpillent sur tout l'écran (positions en fraction de l'écran)
  const grainsRef = useRef(
    Array.from({ length: 70 }, (_, i) => {
      const angle = (i / 70) * Math.PI * 2 + Math.random() * 0.6;
      const portee = 0.55 + Math.random() * 0.75;
      return {
        dx: Math.cos(angle) * portee,
        dy: Math.sin(angle) * portee * 0.85 - 0.1,
        debut: 0.42 + Math.random() * 0.28,
        taille: 0.014 + Math.random() * 0.022,
        rot0: Math.random() * Math.PI * 2,
        tours: (Math.random() - 0.5) * 6,
        teinte: 20 + Math.random() * 8,
        clair: 18 + Math.random() * 12,
      };
    })
  );

  // Quelques grains pré-dessinés une seule fois (sprites), puis simplement copiés à chaque image
  const spritesRef = useRef(null);
  const sprites = () => {
    if (spritesRef.current) return spritesRef.current;
    const R = 64;
    spritesRef.current = Array.from({ length: 6 }, (_, k) => {
      const teinte = 20 + k * 1.5, clair = 18 + (k % 3) * 5;
      const c = document.createElement("canvas");
      c.width = c.height = R * 2 + 4;
      const ctx = c.getContext("2d");
      ctx.translate(R + 2, R + 2);
      const r = R;
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1);
      g.addColorStop(0, `hsl(${teinte} 38% ${clair + 16}%)`);
      g.addColorStop(1, `hsl(${teinte} 48% ${clair}%)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.72, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `hsl(${teinte} 60% ${Math.max(clair - 14, 6)}%)`;
      ctx.lineWidth = r * 0.14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.78);
      ctx.bezierCurveTo(r * 0.28, -r * 0.3, -r * 0.28, r * 0.3, 0, r * 0.78);
      ctx.stroke();
      return c;
    });
    return spritesRef.current;
  };

  const ctxRef = useRef(null);
  const dernierRef = useRef(-1);
  const rafRef = useRef(0);

  const dessiner = (f = etatRef.current.frame) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = ctxRef.current || (ctxRef.current = canvas.getContext("2d", { alpha: false }));
    const W = canvas.width, H = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);

    const image = imagesRef.current[Math.round(f)];
    if (image?.complete && image.naturalWidth) {
      const iw = image.naturalWidth, ih = image.naturalHeight;
      // "cover" sur grand écran, sans trop zoomer sur mobile
      const s = Math.min(Math.max(W / iw, H / ih), (1.7 * W) / iw);
      const dw = iw * s, dh = ih * s;
      const ox = (W - dw) / 2, oy = (H - dh) / 2 + H * 0.04;
      ctx.drawImage(image, ox, oy, dw, dh);
      // Sur mobile la vidéo ne remplit pas la hauteur : on fond ses bords haut et bas dans le blanc
      if (oy > 0) {
        const fondu = dh * 0.18;
        const haut = ctx.createLinearGradient(0, oy, 0, oy + fondu);
        haut.addColorStop(0, "#fff");
        haut.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = haut;
        ctx.fillRect(0, 0, W, oy + fondu);
        const bas = ctx.createLinearGradient(0, oy + dh, 0, oy + dh - fondu);
        bas.addColorStop(0, "#fff");
        bas.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = bas;
        ctx.fillRect(0, oy + dh - fondu, W, H);
      }
    }

    const p = f / (FRAMES - 1);
    const unite = Math.min(W, H * 1.6);
    const sp = sprites();
    grainsRef.current.forEach((g, i) => {
      const t = (p - g.debut) / (1 - g.debut);
      if (t <= 0) return;
      const e = 1 - Math.pow(1 - Math.min(t, 1), 2.4);
      const x = W / 2 + g.dx * W * 0.62 * e;
      const y = H * 0.5 + g.dy * H * 0.75 * e + H * 0.18 * t * t;
      const r = unite * g.taille * (0.35 + 0.65 * Math.min(t * 3, 1));
      const rot = g.rot0 + g.tours * e;
      const cos = Math.cos(rot), sin = Math.sin(rot), k = r / 64;
      ctx.setTransform(cos * k, sin * k, -sin * k, cos * k, x, y);
      ctx.drawImage(sp[i % sp.length], -66, -66);
    });
  };

  // Une seule mise à jour par image d'écran, et seulement si quelque chose a bougé
  const demanderDessin = () => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const f = etatRef.current.frame;
      if (Math.abs(f - dernierRef.current) < 0.01) return;
      dernierRef.current = f;
      dessiner(f);
    });
  };

  const redimensionner = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // La vidéo fait 1260 px de large : inutile de dessiner en très haute résolution
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const k = Math.min(dpr, 1800 / Math.max(canvas.clientWidth, 1));
    const w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    dernierRef.current = etatRef.current.frame;
    dessiner();
  };

  useLayoutEffect(() => {
    redimensionner();
    window.addEventListener("resize", redimensionner);
    return () => window.removeEventListener("resize", redimensionner);
  }, []);

  useLayoutEffect(() => {
    imagesRef.current = Array.from({ length: FRAMES }, (_, i) => {
      const im = new Image();
      im.src = `${import.meta.env.BASE_URL}sequence/moka-${String(i + 1).padStart(3, "0")}.webp`;
      im.decoding = "async";
      if (i === 0) im.onload = () => dessiner();
      else im.onload = () => im.decode?.().catch(() => {});
      return im;
    });
  }, []);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const lenis = new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // 1. Hero : les mots s'écartent, la moka s'approche, les grains passent devant
      const hero = gsap.timeline({
        scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: 0.6 },
        defaults: { duration: 1 },
      });
      hero
        .to(".hero-gauche", { xPercent: -45, ease: "none" }, 0)
        .to(".hero-droite", { xPercent: 45, ease: "none" }, 0)
        .to(".hero-bas", { opacity: 0, y: 40, ease: "none", duration: 0.3 }, 0);

      // Entrée au chargement
      gsap.from(".hero-gauche, .hero-droite", { y: 80, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.12 });
      gsap.from(".hero-video", { y: -80, opacity: 0, duration: 1.3, ease: "power3.out", delay: 0.2 });

      // La vidéo Kling, image par image, pilotée par le scroll
      const etat = etatRef.current;
      gsap.to(etat, {
        frame: FRAMES - 1,
        ease: "none",
        scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: 0.4 },
        onUpdate: demanderDessin,
      });

      // 2. Verser
      gsap.timeline({ scrollTrigger: { trigger: "#verser", start: "top bottom", end: "bottom top", scrub: 0.6 } })
        .fromTo(".verser-mot", { xPercent: -25 }, { xPercent: 10, ease: "none" }, 0)
        .fromTo(".doucement-mot", { xPercent: 25 }, { xPercent: -10, ease: "none" }, 0)
        .fromTo(".verser-img", { yPercent: 12, scale: 1.08 }, { yPercent: -6, scale: 1, ease: "none" }, 0);

      // 3. Sip
      gsap.fromTo(".sip-mot", { scale: 0.55, opacity: 0.3 }, {
        scale: 1, opacity: 1, ease: "none",
        scrollTrigger: { trigger: "#sip", start: "top bottom", end: "center center", scrub: 0.6 },
      });

      // 4. Trouve ta tasse
      gsap.timeline({ scrollTrigger: { trigger: "#envies", start: "top 85%", end: "center center", scrub: 0.6 } })
        .from(".tasse-img", { scale: 0.8, yPercent: 15, ease: "none" }, 0)
        .from(".envie-g", { xPercent: -60, rotate: -8, opacity: 0, ease: "none", stagger: 0.05 }, 0)
        .from(".envie-d", { xPercent: 60, rotate: 8, opacity: 0, ease: "none", stagger: 0.05 }, 0);
    }, root);

    return () => {
      ctx.revert();
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <div ref={root} className="overflow-x-clip">
      <a href="#carte" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-moka focus:px-4 focus:py-2 focus:text-creme">
        Aller à la carte
      </a>

      {/* Navigation */}
      <header className="fixed inset-x-0 top-0 z-40 bg-creme/80 backdrop-blur-md">
        <nav aria-label="Navigation principale" className="flex items-center justify-between gap-4 px-5 py-4 md:px-12">
          <a href="#" className="text-[1.05rem] font-bold tracking-[0.04em] no-underline">
            PAUSE <span className="font-normal">/ BXL</span>
          </a>
          <div className="flex items-center gap-2 text-sm md:gap-6">
            <button onClick={() => goTo("#envies")} className="hidden min-h-11 px-2 md:block">Envies</button>
            <button onClick={() => goTo("#carte")} className="hidden min-h-11 px-2 md:block">Carte</button>
            <button onClick={() => goTo("#carte")} className="min-h-11 rounded-full bg-moka px-5 font-semibold text-creme hover:bg-espresso">
              Trouver un café
            </button>
          </div>
        </nav>
      </header>

      <main>
        {/* 1. HERO */}
        <section id="hero" aria-label="Accueil" className="relative h-[320vh]">
          <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden bg-creme px-5 pt-24 pb-8 md:px-12">
            <p className="text-xs font-semibold tracking-[0.08em]">BRUXELLES <span className="mx-2">›</span> CAFÉS DE SPÉCIALITÉ</p>

            <h1 className="relative z-10 flex flex-wrap items-baseline justify-between gap-x-10 leading-[0.85] font-normal">
              <span className="hero-gauche font-bloc text-[clamp(4.5rem,13vw,13rem)]">PAUSE</span>
              <span className="hero-droite font-retro text-[clamp(4.5rem,13vw,13rem)] text-rouille">café</span>
            </h1>

            <div className="pointer-events-none absolute inset-0 z-20 mix-blend-multiply">
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="Une cafetière moka s'ouvre puis éclate en un nuage de grains de café"
                className="hero-video block h-full w-full will-change-transform"
              />
            </div>

            <div className="hero-bas relative z-40 flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-[320px]">
                <p className="text-[0.95rem] leading-relaxed">
                  Vous aussi, vous aimez votre pause café&nbsp;? Ce site regroupe les cafés de Bruxelles au même endroit&nbsp;:
                  filtrez par quartier ou par envie, et trouvez votre prochaine adresse.
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <button onClick={() => goTo("#carte")} className="min-h-12 rounded-full bg-moka px-6 text-sm font-semibold text-creme hover:bg-espresso">
                    Voir la carte
                  </button>
                  <button onClick={() => goTo("#envies")} aria-label="Voir les envies" className="grid size-12 place-items-center rounded-full border-2 border-moka hover:bg-moka hover:text-creme">
                    <Arrow />
                  </button>
                </div>
              </div>
              <p className="hidden items-center gap-4 text-sm md:flex">
                <Arrow />
                <span className="block h-0.5 w-24 bg-moka/20"><span className="block h-0.5 w-8 bg-moka" /></span>
                Moudre, verser, siroter
              </p>
            </div>
          </div>
        </section>

        {/* 2. VERSER */}
        <section id="verser" aria-labelledby="verser-titre" className="relative overflow-hidden bg-creme pt-24 pb-10">
          <p className="px-5 text-xs font-semibold tracking-[0.08em] md:px-12">TORRÉFIÉ À BRUXELLES</p>
          <h2 id="verser-titre" className="relative z-0 mt-2 font-normal leading-[0.82]">
            <span className="verser-mot block px-5 font-bloc text-[clamp(3.5rem,10vw,9.5rem)] md:px-12">VERSER</span>
            <span className="doucement-mot block pr-5 text-right font-retro text-[clamp(5rem,17vw,16rem)] text-caramel md:pr-12">doucement</span>
          </h2>
          <img
            src={img("verser.webp")}
            alt="Une bouilloire verse de l'eau chaude sur un filtre V60 posé sur une carafe, à côté d'un pot en terre cuite et de grains de café"
            className="verser-img fondu relative z-10 -mt-[12vw] w-full"
          />
          <p className="mx-auto mt-4 max-w-[52ch] px-5 text-center text-lg text-grain">
            V60, espresso ou batch brew : les adresses de ce guide servent des cafés de saison, torréfiés avec soin.
          </p>
        </section>

        {/* 3. SIP */}
        <div aria-hidden="true" className="relative h-24 overflow-hidden bg-creme">
          <svg viewBox="0 0 2880 100" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-24 w-[200%] animate-[vague_11s_linear_infinite]">
            <path d="M0 50 Q 180 0 360 50 T 720 50 T 1080 50 T 1440 50 T 1800 50 T 2160 50 T 2520 50 T 2880 50 V 100 H 0 Z" fill="#3B2216" />
          </svg>
        </div>
        <section id="sip" aria-label="Ta pause café" className="bg-espresso px-5 py-16 text-center text-creme md:px-12">
          <p className="sip-mot font-retro text-[clamp(4rem,12vw,12rem)] leading-[0.95]">
            Ta pause <span className="whitespace-nowrap text-caramel">café</span>
          </p>
          <p className="mx-auto mt-6 max-w-[40ch] text-lg text-creme/75">
            Espresso au comptoir, filtre en terrasse ou flat white devant le laptop.
          </p>
        </section>
        <div aria-hidden="true" className="relative h-24 overflow-hidden bg-creme">
          <svg viewBox="0 0 2880 100" preserveAspectRatio="none" className="absolute top-0 left-0 h-24 w-[200%] animate-[vague_15s_linear_infinite_reverse]">
            <path d="M0 50 Q 180 100 360 50 T 720 50 T 1080 50 T 1440 50 T 1800 50 T 2160 50 T 2520 50 T 2880 50 V 0 H 0 Z" fill="#3B2216" />
          </svg>
        </div>

        {/* 4. TROUVE TA TASSE */}
        <section id="envies" aria-labelledby="envies-titre" className="relative px-5 pt-10 pb-20 md:px-12">
          <h2 id="envies-titre" className="mx-auto max-w-[9ch] text-center font-bloc text-[clamp(3.5rem,8vw,7rem)] leading-[0.92] font-normal">
            TROUVE TA TASSE
          </h2>
          <div className="relative mt-4">
            <div aria-hidden="true" className="absolute top-[8%] left-1/2 z-10 flex -translate-x-1/2 gap-6">
              {[0, 1, 2].map((i) => (
                <span key={i} className="block h-16 w-1 rounded-full bg-moka/15" style={{ animation: `vapeur 3.4s ease-in-out ${i * 1.1}s infinite` }} />
              ))}
            </div>
            <img src={img("tasse.webp")} alt="Une tasse de flat white avec un dessin de latte art" className="tasse-img fondu mx-auto w-full max-w-[1400px]" />

            <ul className="relative z-20 mt-[-6vw] grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ENVIES.map((e, i) => (
                <li key={e.tag} className={i < 2 ? "envie-g" : "envie-d"}>
                  <button
                    type="button"
                    onClick={() => pickEnvie(e.tag)}
                    className={`group flex h-full w-full flex-col gap-2 rounded-[1.75rem] bg-mousse p-6 text-left shadow-[0_30px_50px_-32px_rgba(42,24,16,.55)] transition-transform hover:-translate-y-1 ${
                      i === 1 || i === 2 ? "lg:-translate-y-8 lg:hover:-translate-y-9" : ""
                    }`}
                  >
                    <span className="text-xs font-bold tracking-[0.08em] text-grain">{e.kicker.toUpperCase()}</span>
                    <span className="font-retro text-3xl leading-tight">{e.label}</span>
                    <span className="text-[0.95rem] leading-snug text-grain">{e.desc}</span>
                    <span className="mt-auto flex items-center justify-between pt-4">
                      <span className="text-sm font-semibold">{count(e.tag)} café{count(e.tag) > 1 ? "s" : ""}</span>
                      <span className="grid size-11 place-items-center rounded-full bg-moka text-creme transition-transform group-hover:translate-x-1">
                        <Arrow />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5. GUIDE */}
        <Guide tags={tags} setTags={setTags} />
      </main>

      <footer className="border-t border-moka/10 px-5 py-6 text-sm text-grain md:px-12">
        Adresses tirées de visit.brussels et du Fooding (novembre 2026). Les horaires changent : vérifiez avant de vous déplacer.
        Projet réalisé par Hafsa Lamtalssi.
      </footer>
    </div>
  );
}
