# PLANET

App desktop Mac qui affiche en temps reel, sur une carte mondiale, la position des **avions**, **bateaux**, **satellites** et les **webcams publiques**.

## Stack

- **Electron** (shell desktop)
- **React 18 + TypeScript + Vite** (renderer)
- **MapLibre GL JS** (carte WebGL, gratuit)
- **satellite.js** (propagation SGP4 des orbites)
- Sources gratuites : OpenSky Network (avions), AISStream.io (bateaux), Celestrak (TLE satellites), Windy Webcams API (webcams) + liste curee fallback

## Installation

```bash
npm install
```

## Configuration (optionnelle)

Les **avions** et **satellites** fonctionnent sans aucune cle API.
Les **cameras** fonctionnent avec une liste curee de 30 webcams celebres par defaut (Trevi, Times Square, Eiffel, Shibuya, etc.), sans cle.

```bash
cp .env.example .env
```

Puis edite `.env` :

| Variable | Utilite | Obtention |
|---|---|---|
| `AISSTREAM_API_KEY` | Active le layer **bateaux** (AIS temps reel mondial) | Compte gratuit sur https://aisstream.io |
| `WINDY_API_KEY` | Passe le layer **cameras** en mode complet (~2000 webcams mondiales via Windy Webcams API v3) au lieu de la liste curee de 30 | Compte gratuit sur https://api.windy.com/keys (10 000 req/jour) |

Toutes les cles sont optionnelles et lues uniquement par le main process Electron, jamais exposees au renderer.

## Lancement en dev

```bash
npm run dev
```

Ouvre une fenetre Electron avec la carte mondiale. Les devtools s'ouvrent en mode detache.

## Build production

```bash
npm run build   # compile le renderer (vite) + le main process (tsc)
npm start       # lance l'app sur le build production
```

## Packaging en .app / .dmg

```bash
npm run dist
```

Produit `dist-app/PLANET-*.dmg`. Pour installer : glisser l'app dans `/Applications`. A la premiere ouverture, faire clic-droit > Ouvrir (pas de signature Apple Developer).

## Controles

- Clic-glisser : deplacer la carte
- Molette : zoomer
- Clic sur un marker : afficher les details (bouton "Ouvrir la webcam" pour les cameras)
- Boutons en haut a gauche : toggler chaque layer (avions / bateaux / satellites / cameras)

## Limites connues (v1)

- **OpenSky anonyme** : rate limit 10 s, 400 req/jour. Pour du vrai temps reel, creer un compte gratuit OpenSky.
- **Satellites** : limite a ~200 satellites pour garder le rendu fluide. Modifiable dans `src/hooks/useSatellites.ts` (constante `MAX_SATS`).
- **Base map** : style demo MapLibre (tuiles basiques). Pour une carte plus detaillee, passer a un provider type Protomaps, MapTiler ou OSM raster.
- **Pas de clustering** : au-dela de ~20 000 points combines, le rendu peut ralentir.
