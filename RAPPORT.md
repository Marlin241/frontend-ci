# Rapport : Résultats des tests, difficultés et perspectives

## 1. Introduction

Dans le cadre du projet BiblioTicket, nous avons développé une interface frontend permettant aux utilisateurs de consulter les livres disponibles, de rechercher des ouvrages, de consulter leurs détails et de gérer leurs réservations.

Ce rapport présente les résultats des tests effectués, les principales difficultés rencontrées pendant le développement ainsi que les perspectives d'amélioration du frontend.

## 2. Résultats des tests

Plusieurs vérifications ont été réalisées afin de contrôler le bon fonctionnement de l'application.

### 2.1 Tests automatisés

Les tests ont été exécutés avec Vitest.

Résultat obtenu :
- 6 fichiers de tests exécutés.
- 16 tests réussis.
- Aucun test en échec.

Les tests permettent notamment de vérifier le fonctionnement des différents composants et pages de l'application.

### 2.2 Vérification du build

La commande suivante a été exécutée :

`npm run build`

Résultat : la compilation de l'application s'est terminée avec succès.

### 2.3 Vérification du code

La commande `git diff --check` a également été exécutée afin de vérifier l'absence d'erreurs liées aux espaces et aux modifications du code.

Aucune erreur n'a été signalée.

### 2.4 Fonctionnalités vérifiées

Les fonctionnalités suivantes ont été développées ou vérifiées :

- Affichage des livres dans le catalogue.
- Recherche de livres.
- Filtrage par catégorie et disponibilité.
- Affichage des détails d'un livre.
- Réservation d'un livre.
- Affichage des tickets de réservation.
- Génération d'un QR code pour chaque ticket.
- Annulation d'une réservation en attente.
- Affichage des statuts en français.
- Affichage du temps restant avant expiration d'un ticket.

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

Le développement du frontend de BiblioTicket a permis de mettre en place les principales fonctionnalités de consultation du catalogue et de gestion des réservations.

Les tests automatisés ont été exécutés avec succès : 16 tests sur 16 sont passés. La compilation de production s'est également terminée sans erreur.

Les difficultés rencontrées ont été corrigées progressivement. Le travail réalisé a ensuite été envoyé sur GitHub et la Pull Request a été fusionnée dans la branche principale.

Ce travail constitue une base fonctionnelle qui pourra être améliorée dans les prochaines versions du projet.