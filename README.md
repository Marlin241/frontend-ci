# BiblioTicket – frontend

Interface React (Vite) servie par Nginx (examen DevOps, L3 Big Data, DIT – Groupe 2).

- Image : <https://hub.docker.com/r/marlin241/biblioticket-frontend>
- Backend : <https://github.com/Marlin241/backend-ci>
- Déploiement : <https://github.com/Marlin241/deployment-cd>

## Travailler à plusieurs : à lire avant de coder

La branche `main` est **protégée** : personne ne peut pousser dessus directement. On travaille sur sa propre branche, puis on ouvre une **pull request** (PR). **Merger une PR dans `main` met le site en ligne à jour**, automatiquement.

### La première fois seulement

1. Accepter l'invitation GitHub reçue par e-mail (ou sur <https://github.com/Marlin241/frontend-ci/invitations>).
2. Installer [Git](https://git-scm.com/downloads) et [Node.js 22](https://nodejs.org/).
3. Dire à Git qui vous êtes (avec l'e-mail de votre compte GitHub) :
   ```bash
   git config --global user.name "Votre Nom"
   git config --global user.email "vous@exemple.com"
   ```
4. Récupérer le code :
   ```bash
   git clone https://github.com/Marlin241/frontend-ci.git
   cd frontend-ci
   ```
   Au premier envoi, Git demande de vous connecter à GitHub dans le navigateur.

### Pour chaque carte Trello

**1. Partir de la dernière version et créer sa branche.** Un nom court avec votre prénom, sans espace ni accent, par exemple `omar-catalogue` :
```bash
git switch main
git pull
git switch -c prenom-sujet
```
Déplacer la carte Trello dans « En cours ».

**2. Coder, puis vérifier que les tests passent :**
```bash
npm test
npm run build
```

**3. Enregistrer et envoyer son travail :**
```bash
git status                          # liste les fichiers modifiés : tout est bien voulu ?
git add .
git commit -m "US01 : liste des livres"   # une phrase qui dit ce qui a été fait
git push -u origin prenom-sujet
```
Les fois suivantes, sur la même branche, `git add .`, `git commit -m "..."` puis `git push` suffisent.

**4. Ouvrir la pull request.** Aller sur <https://github.com/Marlin241/frontend-ci/pulls>, cliquer sur **New pull request** (ou sur le bandeau jaune **Compare & pull request**), choisir `base: main` et `compare: prenom-sujet`, décrire en deux lignes, puis **Create pull request**.

**5. Attendre les tests.** Ils se lancent seuls en une à deux minutes.
- ✅ vert : passer à l'étape 6.
- ❌ rouge : cliquer sur **Details** pour lire l'erreur, corriger, puis refaire l'étape 3. La PR se met à jour toute seule. Le bouton **Merge** reste bloqué tant que c'est rouge.

**6. Demander la validation.** Prévenir Roland (`@Marlin241`) que la PR est prête, avec son lien. **Seul Roland valide et merge** : GitHub bloque le bouton **Merge** tant qu'il n'a pas approuvé. S'il demande une correction, la faire sur la même branche puis `git push` : la PR se met à jour toute seule, il ne faut pas en ouvrir une autre.

**7. Vérifier en ligne** après quelques minutes : <https://biblioticket.wemmo.app> (le numéro de version change en bas de page). Commenter la carte Trello, cocher la checklist et la passer en « En revue ».

### En cas de problème

**« GitHub dit que ma PR a des conflits »** ou « ma branche est en retard » :
```bash
git switch main
git pull
git switch prenom-sujet
git merge main
```
S'il y a un conflit, ouvrir les fichiers signalés, garder le bon texte, supprimer les lignes `<<<<<<<`, `=======` et `>>>>>>>`, puis `git add .`, `git commit` et `git push`.

**« J'ai codé sur `main` et le push est refusé »** (`protected branch`). Rien n'est perdu : créer une branche avec ce travail et l'envoyer.
```bash
git switch -c prenom-sujet
git add .
git commit -m "ce que j'ai fait"    # à sauter si c'est déjà fait
git push -u origin prenom-sujet
```

**Bloqué depuis plus de 2 heures :** le signaler en commentaire sur la carte Trello.

### À ne jamais faire
- Mettre un mot de passe, un jeton ou une adresse de serveur dans le code : les dépôts sont publics.
- Modifier les fichiers de `.github/workflows/` sans en parler à Roland.
- Forcer un envoi (`git push --force`).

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

## Qui modifie quel fichier

| Écran | Fichier dans `src/pages/` |
|---|---|
| Catalogue, recherche et filtres (US01, US02) | `Catalogue.jsx` |
| Fiche livre et Mes tickets (US03 à US05) | `FicheLivre.jsx`, `MesTickets.jsx` |
| Connexion et inscription (US11) | `Connexion.jsx`, `Inscription.jsx` |
| Guichet (US06, US08, US10) | `Guichet.jsx` |
| Gestion du catalogue (US07) | `GestionCatalogue.jsx` |
| File d'attente (US09) | `FicheLivre.jsx` (se coordonner avec la fiche livre) |
| Tableau de bord (US12) | `TableauDeBord.jsx` |
| Administration (US14, US15) | `Administration.jsx` |
| Notifications (US13) | `Notifications.jsx` |

Connexion, à partir de la réponse du backend :
```js
import { api, jeton } from '../api.js'

const session = await api('/api/auth/login', { method: 'POST', corps: { email, mot_de_passe } })
jeton.enregistrer(session.access_token)   // les appels suivants sont authentifiés
```

Les endpoints disponibles sont décrits sur <https://biblioticket.wemmo.app/docs>.

## Pipeline

GitHub Actions (`.github/workflows/ci.yml`) : `npm ci` → tests Vitest → build → image Docker → push Docker Hub (SHA court et `latest`) → déclenchement du déploiement.

## Lancer le frontend en local

### Prérequis
- Node.js 22 ou version compatible.
- Le backend doit être démarré sur http://127.0.0.1:8000.

### Installer les dépendances
```bash
npm install
```

### Démarrer le frontend
```bash
npm run dev
```
Ouvrir ensuite http://localhost:5173.

### Vérifier le projet
```bash
npm test
npm run build
```
