# Touchline — CMS de data storytelling sportif (SAÉ 501.2)

CMS dans lequel des journalistes sportifs racontent matchs, équipes et saisons à partir de données
(CSV, JSON ou API open data), avec des visualisations interactives notées bloc par bloc par les abonnés.
Interface tirée de la maquette Figma « Touchline ».

## Organisation du dépôt

| Dossier | Contenu |
|---|---|
| `frontend/` | Front React 18 + Vite : site public, éditeur d'articles, espace fournisseur de données, thèmes |
| `database/schema.sql` | Structure relationnelle MySQL (chargée par le conteneur `db`) |
| `docs/api.md` | Contrat de l'API REST à implémenter en Symfony, droits par rôle |
| `docker/`, `docker-compose.yml` | nginx (front + relais API), PHP-FPM (profil `back`), MySQL, phpMyAdmin |
| `non-code/` | Sujets de la SAÉ et livrables des TP Docker |

## Lancer le front

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm test           # tests unitaires (CSV, types de variables, règles des graphiques, agrégations)
```

Sans `VITE_API_URL`, le front fonctionne avec une **API simulée** (données dans le `localStorage` du navigateur) ;
avec `VITE_API_URL`, il appelle le back Symfony (voir plus bas).

**Connexion** : bouton « Connexion » de l'en-tête (page `/connexion`, d'après la maquette Figma).
Un compte de test existe pour chaque rôle (abonné, auteur, éditeur, designer, fournisseur de données,
administrateur) ; les identifiants sont dans [`docs/comptes-de-test.md`](docs/comptes-de-test.md).
Sans connexion, on navigue en **visiteur**. Le site ne contient que les empreintes PBKDF2 des mots de passe ;
`node scripts/create-test-accounts.mjs` régénère tous les comptes. Un administrateur peut remettre la démo
à zéro depuis le studio (vue d'ensemble).

## Version en ligne

Site publié sur **https://deepdraft.fr/touchline/** (hébergement alwaysdata) avec le **back Symfony** :
les comptes, articles, notes, commentaires, jeux de données et thèmes sont enregistrés dans la base MySQL
(MariaDB) `azurus_touchline`. L'ancienne adresse `/touchdown/` redirige vers `/touchline/`.

Les comptes de test de [`docs/comptes-de-test.md`](docs/comptes-de-test.md) (un par rôle) existent en ligne
avec les mêmes mots de passe. Chacun peut aussi **créer un compte** abonné (page Connexion) ;
l'administrateur attribue ensuite les rôles depuis la page Auteurs.

### Front sur Vercel (déploiement depuis GitHub)

Le front est aussi déployé par **Vercel** à chaque push (production sur `main`, préversion sur chaque pull request),
ce qui permet à tous les membres du dépôt de gérer la mise en ligne depuis GitHub.

- Projet Vercel importé depuis ce dépôt avec **Root Directory = `frontend`** ; tout le reste est dans
  [`frontend/vercel.json`](frontend/vercel.json) (build `VITE_BASE=/ VITE_API_URL=/touchline`).
- Le back Symfony et la base restent sur alwaysdata : Vercel relaie `/touchline/*` (API, `uploads/`, proxy open data)
  vers `https://deepdraft.fr/touchline/*`. Toute modification du back se déploie donc toujours avec `deploy-server.sh`.
- Ajouter un collègue : l'inviter comme collaborateur du dépôt GitHub (et, pour accéder au tableau de bord, dans l'équipe Vercel).

### Où sont les fichiers sur alwaysdata

| Dossier (accessible en SFTP/FTP, ex. FileZilla) | Contenu |
|---|---|
| `~/touchline/` | Dépôt Git complet ; le back Symfony tourne depuis `~/touchline/backend` (hors du dossier web) |
| `~/touchline/backend/.env.local` | Secrets du serveur (mot de passe MySQL, `APP_SECRET`) — jamais versionné |
| `~/www/deepdraft/touchline/` | Front construit (`index.html`, `assets/`…), `api.php` (relais vers Symfony), `.htaccess` |
| `~/www/deepdraft/touchline/uploads/` | Fichiers déposés par les utilisateurs (CSV, images) — conservés entre deux mises en ligne |

### Mettre à jour le site

Depuis un terminal SSH sur alwaysdata (SSH web : administration → Accès distant → SSH → « par le Web ») :

```bash
bash ~/touchline/scripts/deploy-server.sh            # branche main
```

ou depuis votre poste : `./scripts/deploy-alwaysdata.sh` (clé SSH `~/.ssh/alwaysdata_touchline`). Le script récupère
la branche, installe les dépendances, applique les migrations Doctrine, construit le front pour `/touchline/` et le publie.
Vérification de bout en bout : `scripts/smoke-test-api.sh https://deepdraft.fr/touchline` (44 contrôles).

Première installation (déjà faite) : `git clone` du dépôt dans `~/touchline`, base MySQL créée dans l'administration,
puis `deploy-server.sh` crée `backend/.env.local` où l'on renseigne le mot de passe MySQL.

## Back Symfony (`backend/`)

API REST Symfony 7.4 + Doctrine ORM (contrat : [`docs/api.md`](docs/api.md)) :

- `src/Entity/` : utilisateurs, articles, blocs, visualisations, jeux de données, médias, notes, commentaires,
  signalements, thèmes ; structure créée par la migration `migrations/Version20261123140000.php` ;
- `src/Security/Permissions.php` : mêmes droits par rôle que `frontend/src/auth/permissions.js` ;
- connexion par `json_login` (session par cookie, 5 essais par minute), inscription limitée à 5 comptes par heure et par IP ;
- `src/Controller/Admin/` : **back-office** EasyAdmin sur `/admin`, réservé aux administrateurs (connexion par
  formulaire, même session que l'API) : utilisateurs (rôle, bannissement), articles (statut, sport, sujet ;
  « Supprimé » = suppression logique), jeux de données, médias, thèmes, signalements, commentaires et notes.
  Le contenu des articles et le typage des variables restent dans le site React ;
- `php bin/console app:seed` : comptes de test et articles de démonstration (`fixtures/seed.json`,
  produit par `node scripts/export-seed.mjs` à partir des données du front) ; ne fait rien si des comptes existent.

```bash
cd backend
composer install
DATABASE_URL="sqlite:///%kernel.project_dir%/var/dev.db" php bin/console doctrine:migrations:migrate -n
DATABASE_URL="sqlite:///%kernel.project_dir%/var/dev.db" php bin/console app:seed
php bin/console assets:install public                 # CSS/JS du back-office
DATABASE_URL="sqlite:///%kernel.project_dir%/var/dev.db" php -S 127.0.0.1:8000 -t public
# back-office : http://127.0.0.1:8000/admin (compte administrateur de docs/comptes-de-test.md)
# front branché sur ce back : cd frontend && VITE_API_URL=http://127.0.0.1:8000 npm run dev
```

## Lancer avec Docker

```bash
cp .env.example .env
docker compose up -d --build                  # front sur :8080 (back-office sur :8080/admin), phpMyAdmin sur :8081
docker compose --profile back up -d --build   # + PHP-FPM, quand le dossier backend/ (Symfony) existe
```

Préparer un PC Windows neuf pour l'oral Docker : [`non-code/livrables/JLAS/oral/installation_poste_oral.md`](non-code/livrables/JLAS/oral/installation_poste_oral.md).

Versions : nginx 1.30 (stable), Node 24 LTS (build du front), PHP 8.5-FPM, MySQL 8.4 LTS, phpMyAdmin 5.2.

### Tests du back

```bash
cd backend
vendor/bin/phpunit          # 32 tests : droits par rôle, session, commentaires, proxy, mot de passe oublié
```

Base SQLite jetable recréée à chaque lancement par les vraies migrations et `app:seed` (`tests/bootstrap.php`).
Lancés par GitHub Actions à chaque push et pull request (`.github/workflows/backend-tests.yml`).

### Images sur Docker Hub

Les images `touchline-web` et `touchline-php` sont construites et publiées par GitHub Actions
(`.github/workflows/docker-hub.yml`) à chaque push sur `main` : construction seule sur les pull requests.
Il faut deux secrets dans le dépôt (Settings → Secrets and variables → Actions) : `DOCKERHUB_USERNAME` et
`DOCKERHUB_TOKEN` (jeton Docker Hub en lecture/écriture).

Récupérer et lancer les images publiées sur un autre poste, sans rien construire :

```bash
cp .env.example .env        # HUB_NAMESPACE=azurus41 (https://hub.docker.com/u/azurus41)
docker compose --profile back pull
docker compose --profile back up -d --no-build
```

Publication à la main (sans GitHub Actions) : `docker login`, puis `docker compose --profile back build` et
`docker compose --profile back push`.

## Fonctionnalités du front

- **Accueil** : objets de sport en 3D (three.js / WebGL) que l'on fait défiler ; chacun s'ouvre sur ses données et ses
  articles. Ensuite : le trajet d'un tableau jusqu'à l'article, les rôles du CMS sur un terrain, les derniers articles.
- **Articles** : choix du sport, recherche (Ctrl+K), filtres sujet / date / temps de lecture / favoris, tri, pagination.
  Les filtres sont dans l'adresse, donc partageables.
- **Page article** : blocs titre / texte / image / citation / graphique, sommaire suivi au défilement,
  note de 0 à 5 étoiles par bloc, commentaires, favoris, partage, signalement, sources des données.
- **Visualisations interactives** : barres, camembert, courbe, nuage de points, histogramme, chiffres clés
  (dernière valeur, moyenne, médiane, écart-type…), classement, face-à-face (le lecteur choisit les deux
  protagonistes), heatmap sur terrain. Infobulles, légendes cliquables, tri, nombre de classes réglable,
  tableau des données pour l'accessibilité.
- **Studio** (`/studio`) : l'espace de travail, avec un menu selon le rôle. Vue d'ensemble (brouillons, signalements,
  notes des lecteurs), articles, médiathèque, jeux de données, thème, comptes (rôles, bannissement).
- **Éditeur** : la feuille ressemble à l'article publié. Blocs à insérer entre deux autres et à déplacer (souris ou flèches),
  annuler / rétablir, gras / italique / lien / liste, liste « Prêt à publier », couverture, médiathèque partagée, choix du jeu de données, du type de graphique, des variables
  (les variables incompatibles sont désactivées) et des couleurs, aperçu, apparence propre à l'article.
- **Fournisseur de données** : dépôt d'un CSV, d'un lien CSV/JSON ou d'une API (ex. TheSportsDB),
  aperçu en tableau, problèmes détectés (séparateur, lignes incomplètes), type de chaque variable.
- **Designer** : thème du site, d'une page ou d'un article (couleurs, tailles, police), aperçu en direct.

## Suite du projet

Faits côté back (décembre 2026) : proxy des API open data à clé (`/api/proxy/{id}`), mot de passe oublié par e-mail
(`/api/password/forgot` et `/reset`), réponses en fil aux commentaires (`parentId`), tests PHPUnit lancés par GitHub Actions.

Côté front : page `/reinitialiser-mot-de-passe` (demande du lien, puis nouveau mot de passe) et réponses en fil sous les commentaires.

En production, renseigner dans `backend/.env.local` : `MAILER_DSN` (SMTP alwaysdata), `MAILER_FROM`,
`FRONT_URL=https://deepdraft.fr/touchline` et les clés `FOOTBALL_DATA_KEY`… utiles.
