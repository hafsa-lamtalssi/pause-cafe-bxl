import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { cafes, quartiers, TAGS } from "./cafes.js";

const CENTER = [50.8424, 4.3540];

const pinIcon = (active) =>
  L.divIcon({
    className: "",
    html: `<div class="pin ${active ? "is-active" : ""}"><span></span></div>`,
    iconSize: [30, 30],
    iconAnchor: [4, 30],
  });

function FlyTo({ cafe }) {
  const map = useMap();
  useEffect(() => {
    if (cafe) map.flyTo(cafe.coords, 16, { duration: 0.8 });
  }, [cafe, map]);
  return null;
}

function ResizeOnShow({ view }) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 50);
    return () => clearTimeout(t);
  }, [view, map]);
  return null;
}

function directionsUrl(address) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

export default function App() {
  const [query, setQuery] = useState("");
  const [quartier, setQuartier] = useState("");
  const [tags, setTags] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState("liste"); // mobile uniquement
  const itemRefs = useRef({});

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cafes.filter(
      (c) =>
        (!q || `${c.name} ${c.quartier} ${c.note}`.toLowerCase().includes(q)) &&
        (!quartier || c.quartier === quartier) &&
        tags.every((t) => c.tags.includes(t))
    );
  }, [query, quartier, tags]);

  const selected = cafes.find((c) => c.id === selectedId) ?? null;

  const toggleTag = (t) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const reset = () => {
    setQuery("");
    setQuartier("");
    setTags([]);
  };

  const select = (id, fromMap = false) => {
    setSelectedId((cur) => (cur === id && !fromMap ? null : id));
    if (fromMap) {
      setView("liste");
      requestAnimationFrame(() =>
        itemRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" })
      );
    }
  };

  const hasFilters = query || quartier || tags.length > 0;

  return (
    <div className="flex h-full flex-col">
      {/* En-tête */}
      <header className="bg-facade text-papier">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-5 pt-5 pb-6 md:px-8 md:pt-7">
          <div>
            <p className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span className="inline-block size-5 rounded-full border-[5px] border-lait" aria-hidden="true" />
              Pause
            </p>
            <h1 className="mt-3 max-w-[18ch] text-balance text-[2.5rem] leading-[0.95] font-extrabold tracking-tight [font-stretch:78%] md:text-6xl">
              Où prendre un café à Bruxelles
            </h1>
          </div>
          <p className="max-w-[38ch] text-[0.975rem] leading-snug text-papier/80">
            {cafes.length} adresses de café de spécialité, du canal à Schaerbeek.
            Filtrez par envie, la carte suit.
          </p>
        </div>
      </header>

      {/* Bascule mobile */}
      <div className="flex border-b border-trait bg-papier lg:hidden" role="tablist" aria-label="Affichage">
        {["liste", "carte"].map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`flex-1 py-3 text-sm font-semibold capitalize ${
              view === v ? "border-b-[3px] border-facade text-encre" : "text-gris"
            }`}
          >
            {v === "liste" ? `Liste (${results.length})` : "Carte"}
          </button>
        ))}
      </div>

      <main className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,460px)_1fr]">
        {/* Panneau liste */}
        <section
          aria-label="Liste des cafés"
          className={`min-h-0 flex-col overflow-y-auto border-r border-trait ${
            view === "liste" ? "flex" : "hidden"
          } lg:flex`}
        >
          <div className="sticky top-0 z-10 space-y-3 border-b border-trait bg-papier/95 px-5 py-4 backdrop-blur md:px-6">
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="q">Rechercher un café</label>
              <input
                id="q"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nom, quartier, gaufres…"
                className="min-w-0 flex-1 rounded-lg border border-trait bg-white px-3 py-2.5 text-[0.95rem] placeholder:text-gris/70 focus:border-facade focus:outline-none"
              />
              <label className="sr-only" htmlFor="quartier">Quartier</label>
              <select
                id="quartier"
                value={quartier}
                onChange={(e) => setQuartier(e.target.value)}
                className="rounded-lg border border-trait bg-white px-3 py-2.5 text-[0.95rem] focus:border-facade focus:outline-none"
              >
                <option value="">Tous les quartiers</option>
                {quartiers.map((q) => (
                  <option key={q}>{q}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Envies">
              {Object.entries(TAGS).map(([key, label]) => {
                const on = tags.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleTag(key)}
                    className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                      on
                        ? "border-facade bg-facade text-papier"
                        : "border-trait bg-white text-encre hover:border-facade"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="px-5 pt-4 text-sm text-gris md:px-6" aria-live="polite">
            {results.length} café{results.length > 1 ? "s" : ""}
            {hasFilters && (
              <>
                {" "}·{" "}
                <button onClick={reset} className="font-semibold text-facade underline underline-offset-2">
                  Effacer les filtres
                </button>
              </>
            )}
          </p>

          {results.length === 0 ? (
            <div className="px-5 py-10 md:px-6">
              <p className="text-lg font-semibold">Aucun café ne correspond à tous ces filtres.</p>
              <p className="mt-1 text-gris">Retirez une envie ou changez de quartier.</p>
              <button
                onClick={reset}
                className="mt-4 rounded-lg bg-facade px-4 py-2.5 font-semibold text-papier hover:bg-facade-2"
              >
                Effacer les filtres
              </button>
            </div>
          ) : (
            <ul className="px-3 py-2 md:px-4">
              {results.map((c) => {
                const open = c.id === selectedId;
                return (
                  <li key={c.id} ref={(el) => (itemRefs.current[c.id] = el)}>
                    <article
                      className={`rounded-xl px-3 py-4 transition-colors md:px-4 ${
                        open ? "bg-lait/45" : "hover:bg-trait/40"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => select(c.id)}
                        aria-expanded={open}
                        className="block w-full text-left"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <h2 className="text-xl font-bold tracking-tight [font-stretch:88%]">{c.name}</h2>
                          <span className="shrink-0 text-sm text-gris">{c.quartier}</span>
                        </div>
                        <p className="mt-1 max-w-[52ch] text-[0.95rem] leading-snug text-gris">{c.note}</p>
                      </button>

                      {open && (
                        <div className="mt-3 space-y-2 text-[0.95rem]">
                          <p>{c.address}</p>
                          {c.hours && <p className="text-gris">{c.hours}</p>}
                          {c.tags.length > 0 && (
                            <ul className="flex flex-wrap gap-1.5 pt-1">
                              {c.tags.map((t) => (
                                <li key={t} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium">
                                  {TAGS[t]}
                                </li>
                              ))}
                            </ul>
                          )}
                          <a
                            href={directionsUrl(c.address)}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-block rounded-lg bg-facade px-4 py-2 font-semibold text-papier hover:bg-facade-2"
                          >
                            Itinéraire
                          </a>
                        </div>
                      )}
                    </article>
                  </li>
                );
              })}
            </ul>
          )}

          <footer className="mt-auto border-t border-trait px-5 py-5 text-xs leading-relaxed text-gris md:px-6">
            Adresses tirées de visit.brussels et du Fooding (novembre 2026). Les horaires changent :
            vérifiez avant de vous déplacer. Projet réalisé par Hafsa Lamtalssi.
          </footer>
        </section>

        {/* Carte */}
        <section
          aria-label="Carte des cafés"
          className={`relative min-h-[60vh] ${view === "carte" ? "block" : "hidden"} lg:block lg:min-h-0`}
        >
          <MapContainer center={CENTER} zoom={13} scrollWheelZoom className="absolute inset-0 h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            {results.map((c) => (
              <Marker
                key={c.id}
                position={c.coords}
                icon={pinIcon(c.id === selectedId)}
                title={c.name}
                alt={c.name}
                zIndexOffset={c.id === selectedId ? 1000 : 0}
                eventHandlers={{ click: () => select(c.id, true) }}
              />
            ))}
            <FlyTo cafe={selected} />
            <ResizeOnShow view={view} />
          </MapContainer>
        </section>
      </main>
    </div>
  );
}
