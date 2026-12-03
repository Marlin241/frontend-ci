# BiblioTicket – frontend

Interface React (Vite) servie par Nginx (examen DevOps, L3 Big Data, DIT – Groupe 2).

- Image : <https://hub.docker.com/r/marlin241/biblioticket-frontend>
- Backend : <https://github.com/Marlin241/backend-ci>
- Déploiement : <https://github.com/Marlin241/deployment-cd>

## Lancer en local

Node.js 22. Le backend doit tourner sur le port 8000.

```bash
npm install
npm run dev
```

## Tests et build

```bash
npm test
npm run build
```

## Réaliser un écran

Chaque écran a son fichier dans `src/pages/`. Remplacer le contenu « en construction » par la page.
Les appels à l'API passent par `src/api.js` :

```js
const livres = await api('/api/livres')
```

Les messages d'erreur du backend arrivent dans `erreur.message`.

## Pipeline

GitHub Actions (`.github/workflows/ci.yml`) : `npm ci` → tests Vitest → build → image Docker → push Docker Hub (SHA court et `latest`) → déclenchement du déploiement.
