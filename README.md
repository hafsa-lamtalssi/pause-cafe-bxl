# Pause — où prendre un café à Bruxelles

Un guide de 18 cafés de spécialité à Bruxelles, à filtrer par quartier et par envie, sur une carte interactive.

👉 **Site en ligne :** https://hafsa-lamtalssi.github.io/pause-cafe-bxl/

## Fonctionnalités

- **Carte interactive** (Leaflet + OpenStreetMap) : un clic sur un marqueur ouvre la fiche du café dans la liste, et un clic sur un café centre la carte dessus.
- **Filtres combinables** : recherche texte, quartier, envies (terrasse, torréfaction maison, pour travailler…).
- **Fiche détaillée** : adresse, horaires quand ils sont connus, lien d'itinéraire.
- **Mobile** : onglets Liste / Carte.
- **Accessibilité** : boutons `aria-pressed` et `aria-expanded`, nombre de résultats annoncé (`aria-live`), focus clavier visible, `prefers-reduced-motion` respecté.

## Stack

- React 18 + Vite
- Tailwind CSS v4 (thème personnalisé via `@theme`)
- react-leaflet, fonds de carte CARTO Voyager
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
