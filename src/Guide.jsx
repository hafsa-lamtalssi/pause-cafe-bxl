import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { cafes, quartiers, TAGS } from "./cafes.js";

const CENTER = [50.8424, 4.354];

const pinIcon = (active) =>
  L.divIcon({
    className: "",
    html: `<div class="pin ${active ? "is-active" : ""}"></div>`,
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

const directionsUrl = (address) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

export default function Guide({ tags, setTags }) {
  const [query, setQuery] = useState("");
  const [quartier, setQuartier] = useState("");
  const [selectedId, setSelectedId] = useState(null);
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
  const hasFilters = query || quartier || tags.length > 0;

  const toggleTag = (t) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  const reset = () => {
    setQuery("");
    setQuartier("");
    setTags([]);
  };
  const select = (id, fromMap = false) => {
    setSelectedId((cur) => (cur === id && !fromMap ? null : id));
    if (fromMap)
      requestAnimationFrame(() =>
        itemRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" })
      );
  };

  return (
    <section id="carte" aria-labelledby="carte-titre" className="px-5 pt-10 pb-24 md:px-12">
      <h2 id="carte-titre" className="leading-[0.9]">
        <span className="font-bloc text-[clamp(3rem,6vw,5.5rem)]">OÙ </span>
        <span className="font-retro text-[clamp(3rem,6vw,5.5rem)] text-rouille">aller</span>
      </h2>
      <p className="mt-3 max-w-[48ch] text-lg text-grain">
        Filtre par envie ou par quartier, puis touche un café pour voir son adresse, ses horaires et l’itinéraire.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Envies">
        {Object.entries(TAGS).map(([key, label]) => {
          const on = tags.includes(key);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => toggleTag(key)}
              className={`min-h-11 rounded-full border-2 px-4 text-sm font-semibold transition-colors ${
                on ? "border-moka bg-moka text-creme" : "border-moka/20 bg-mousse hover:border-moka"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(340px,420px)_1fr]">
        <div className="order-2 flex min-w-0 flex-col lg:order-none">
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="q">Rechercher un café</label>
            <input
              id="q"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nom, quartier, gaufres…"
              className="h-12 min-w-0 flex-1 rounded-full border-2 border-moka/15 bg-mousse px-5 placeholder:text-grain/70 focus:border-moka focus:outline-none"
            />
            <label className="sr-only" htmlFor="quartier">Quartier</label>
            <select
              id="quartier"
              value={quartier}
              onChange={(e) => setQuartier(e.target.value)}
              className="h-12 rounded-full border-2 border-moka/15 bg-mousse px-4 focus:border-moka focus:outline-none"
            >
              <option value="">Tous les quartiers</option>
              {quartiers.map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
          </div>

          <p className="mt-4 text-sm text-grain" aria-live="polite">
            {results.length} café{results.length > 1 ? "s" : ""}
            {hasFilters && (
              <>
                {" "}·{" "}
                <button onClick={reset} className="font-semibold text-moka underline underline-offset-2">
                  Effacer les filtres
                </button>
              </>
            )}
          </p>

          {results.length === 0 ? (
            <div className="py-8">
              <p className="text-lg font-semibold">Aucun café ne correspond à tous ces filtres.</p>
              <p className="mt-1 text-grain">Retire une envie ou change de quartier.</p>
            </div>
          ) : (
            <ul className="mt-2 max-h-[480px] overflow-y-auto pr-1 lg:max-h-[560px]" data-lenis-prevent>
              {results.map((c) => {
                const open = c.id === selectedId;
                return (
                  <li key={c.id} ref={(el) => (itemRefs.current[c.id] = el)}>
                    <article
                      className={`rounded-3xl px-5 py-4 transition-colors ${
                        open ? "bg-mousse shadow-[0_24px_40px_-28px_rgba(42,24,16,.55)]" : "hover:bg-mousse/60"
                      }`}
                    >
                      <button type="button" onClick={() => select(c.id)} aria-expanded={open} className="block w-full text-left">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="text-xl font-bold">{c.name}</span>
                          <span className="shrink-0 text-sm text-grain">{c.quartier}</span>
                        </span>
                        <span className="mt-1 block text-[0.95rem] leading-snug text-grain">{c.note}</span>
                      </button>
                      {open && (
                        <div className="mt-3 space-y-2 text-[0.95rem]">
                          <p>{c.address}</p>
                          {c.hours && <p className="text-grain">{c.hours}</p>}
                          <a
                            href={directionsUrl(c.address)}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-block rounded-full bg-moka px-5 py-2.5 text-sm font-semibold text-creme hover:bg-espresso"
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
        </div>

        <div className="relative order-1 min-h-[360px] overflow-hidden rounded-[2rem] lg:order-none lg:min-h-[640px]" aria-label="Carte des cafés">
          <MapContainer center={CENTER} zoom={13} scrollWheelZoom={false} className="absolute inset-0 h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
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
          </MapContainer>
        </div>
      </div>
    </section>
  );
}
