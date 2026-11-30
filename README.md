# Pause — où prendre un café à Bruxelles

Un guide de 18 cafés de spécialité à Bruxelles, raconté au fil du scroll, avec filtres et carte interactive.

👉 **Site en ligne :** https://hafsa-lamtalssi.github.io/pause-cafe-bxl/

## Fonctionnalités

- **Vidéo pilotée par le scroll** : une vidéo de 5 s (générée avec Kling) découpée en images WebP (les 110 premières sont utilisées) et dessinée dans un `<canvas>`. Plus on descend, plus la cafetière moka s'ouvre puis éclate en grains, comme sur les pages produits d'Apple.
- **Page animée au scroll** (GSAP ScrollTrigger + Lenis) : les mots s'écartent autour de la moka, « doucement » glisse derrière la bouilloire, et les cartes d'envies arrivent autour de la tasse.
- **Photos fondues dans la page** : `mix-blend-mode: multiply` et un masque en dégradé font disparaître le fond des photos, ce qui laisse la typographie visible derrière les objets.
- Un clic sur une envie filtre directement le guide.

- **Carte interactive** (Leaflet + OpenStreetMap) : un clic sur un marqueur ouvre la fiche du café dans la liste, et un clic sur un café centre la carte dessus.
- **Filtres combinables** : recherche texte, quartier, envies (terrasse, torréfaction maison, pour travailler…).
- **Fiche détaillée** : adresse, horaires quand ils sont connus, lien d'itinéraire.
- **Mobile** : onglets Liste / Carte.
- **Accessibilité** : boutons `aria-pressed` et `aria-expanded`, nombre de résultats annoncé (`aria-live`), focus clavier visible, `prefers-reduced-motion` respecté.

## Stack

- React 18 + Vite
- Tailwind CSS v4 (thème personnalisé via `@theme`)
- GSAP ScrollTrigger, Lenis (défilement fluide)
- react-leaflet, fonds de carte OpenStreetMap
- Visuels générés par IA (Canva, ChatGPT, Kling) sur fond crème, couleurs harmonisées avec ffmpeg
- Déploiement automatique sur GitHub Pages avec GitHub Actions

## Lancer en local

```bash
npm install
npm run dev
```

## Données

Les adresses viennent de visit.brussels et du Fooding (novembre 2026). Elles sont regroupées dans `src/cafes.js`. Les coordonnées sont approximatives, au niveau de la rue.

---
Réalisé par Hafsa Lamtalssi.
