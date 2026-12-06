# Rapport : Résultats des tests, difficultés et perspectives

## 1. Introduction

Dans le cadre du projet BiblioTicket, nous avons développé une interface frontend permettant aux étudiants de consulter le catalogue, de réserver un livre et de suivre leurs tickets, aux bibliothécaires de gérer le guichet et le catalogue, et aux administrateurs de consulter le tableau de bord et de gérer les comptes.

Ce rapport présente les résultats des tests effectués, les principales difficultés rencontrées pendant le développement ainsi que les perspectives d'amélioration du frontend.

## 2. Résultats des tests

Plusieurs vérifications ont été réalisées afin de contrôler le bon fonctionnement de l'application.

### 2.1 Tests automatisés

Les tests ont été exécutés avec Vitest.

Résultat obtenu sur le frontend :
- 13 fichiers de tests exécutés.
- 61 tests réussis.
- Aucun test en échec.

Les tests vérifient les composants et les pages de l'application : catalogue, connexion, mes tickets, guichet, file d'attente, retrait par code, administration, notifications, gestion du catalogue et tableau de bord.

Le backend dispose de son côté de 117 tests automatisés (`pytest`), exécutés sur PostgreSQL dans le pipeline. Ils couvrent la réservation, le quota, l'expiration des tickets, le catalogue, les tickets du jour, les statistiques, les notifications et les données de démonstration.

Ces deux ensembles de tests tournent à chaque envoi de code dans les pipelines GitHub Actions : une image n'est publiée que si tous les tests réussissent.

Captures : `captures/tests-vitest.png` (résultat des tests) et `captures/build.png` (compilation).

### 2.2 Vérification du build

La commande suivante a été exécutée :

`npm run build`

Résultat : la compilation de l'application s'est terminée avec succès.

### 2.3 Vérification du code

La commande `git diff --check` a également été exécutée afin de vérifier l'absence d'erreurs liées aux espaces et aux modifications du code.

Aucune erreur n'a été signalée.

### 2.4 Fonctionnalités vérifiées

Les fonctionnalités suivantes ont été développées et vérifiées :

Côté étudiant :
- Affichage des livres dans le catalogue, recherche, filtrage par catégorie et disponibilité.
- Affichage des détails d'un livre.
- Réservation d'un livre.
- Affichage des tickets de réservation avec un QR code pour chaque ticket.
- Annulation d'une réservation en attente.
- Affichage des statuts en français et du temps restant avant expiration d'un ticket.
- Notifications, avec une pastille dans le menu.

Côté bibliothécaire :
- Guichet : file d'attente, tickets du jour et retrait par code.
- Gestion du catalogue : ajout, modification et retrait de livres et d'exemplaires.

Côté administrateur :
- Tableau de bord : statistiques, taux de retrait et livres les plus demandés.
- Administration des comptes.

## 3. Difficultés rencontrées et solutions

Pendant le développement, plusieurs difficultés ont été rencontrées.

### 3.1 Conflits lors de la fusion Git

Lors de la récupération des modifications de la branche principale (`main`), des conflits sont apparus dans certains fichiers, notamment `Connexion.jsx`, `Inscription.jsx` et `styles.css`.

**Solution :** les conflits ont été examinés et corrigés afin de conserver les modifications nécessaires. Les changements ont ensuite été validés et envoyés sur la branche de travail.

### 3.2 Difficultés liées aux tests

Un test du catalogue échouait parce que le texte « Disponible » apparaissait à plusieurs endroits dans la page.

**Solution :** le test a été corrigé pour cibler précisément le badge de disponibilité. Après cette correction, tous les tests ont réussi.

### 3.3 Communication avec le backend

Des difficultés de connexion au serveur local ont également été rencontrées pendant le développement.

**Solution :** les vérifications ont été reprises en contrôlant le démarrage des services et les appels effectués par le frontend vers l'API.

### 3.4 Gestion des modifications du projet

Il a également fallu supprimer les anciennes données locales des livres pour utiliser les données récupérées depuis le backend.

**Solution :** les imports et références à l'ancien fichier de données ont été supprimés afin de centraliser la récupération des livres via l'API.

## 4. Perspectives d'amélioration

Plusieurs améliorations peuvent être envisagées pour les prochaines versions :

- Améliorer le design et l'expérience utilisateur.
- Ajouter une meilleure gestion des erreurs de connexion au backend.
- Améliorer l'affichage sur les téléphones et les tablettes.
- Ajouter des tests supplémentaires pour les réservations et les annulations.
- Améliorer l'accessibilité de l'interface.
- Optimiser les performances de l'application.

## 5. Conclusion

Le développement du frontend de BiblioTicket a permis de mettre en place les principales fonctionnalités de consultation du catalogue, de réservation, de guichet, de gestion du catalogue et de statistiques.

Les tests automatisés ont été exécutés avec succès : 61 tests sur 61 pour le frontend et 117 tests pour le backend. La compilation de production s'est également terminée sans erreur.

Les difficultés rencontrées ont été corrigées progressivement. Le travail réalisé est envoyé sur GitHub par Pull Request ; la fusion dans la branche principale déclenche le pipeline, qui exécute les tests puis publie l'image.

Ce travail constitue une base fonctionnelle qui pourra être améliorée dans les prochaines versions du projet.