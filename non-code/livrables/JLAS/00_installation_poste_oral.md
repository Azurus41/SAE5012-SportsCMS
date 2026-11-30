# Installer un PC Windows neuf pour l'oral Docker (R508)

Ce guide part d'un PC Windows 10/11 **sans rien d'installé** et le prépare pour la démonstration de l'oral.
Il est écrit pour être suivi par une personne **ou par un assistant IA** (Claude, etc.) : chaque étape donne
la commande à lancer et le résultat attendu. Ne passez pas à l'étape suivante tant que la vérification échoue.

- Durée : 45 min à 1 h (dont 2 redémarrages possibles).
- Il faut : les **droits administrateur** sur le PC, ~15 Go d'espace disque libre, une bonne connexion.
- Toutes les commandes se tapent dans **PowerShell**.
- À la fin : faire une répétition complète avec [`07_fiche_oral.md`](07_fiche_oral.md).

---

## Étape 1 — Activer WSL 2 (10–15 min, redémarrage)

Ouvrir PowerShell **en administrateur** (clic droit sur Démarrer → « Terminal (administrateur) ») :

```powershell
wsl --install -d Debian
```

Redémarrer le PC quand c'est demandé. Au redémarrage, une fenêtre Debian s'ouvre et demande un nom
d'utilisateur et un mot de passe Linux : en choisir un (la personne qui installe le saisit elle-même).

**Vérification** (PowerShell normal) :

```powershell
wsl -l -v
```

Attendu : une ligne `Debian` avec `VERSION 2`.

> Si `wsl --install` échoue (vieux Windows 10) : activer les deux fonctionnalités puis redémarrer :
> ```powershell
> dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
> dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
> ```
> Si le message parle de virtualisation désactivée : l'activer dans le BIOS (Intel VT-x / AMD-V).

## Étape 2 — Installer Git et Docker Desktop (10–15 min)

PowerShell **en administrateur** :

```powershell
winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements
winget install --id Docker.DockerDesktop -e --accept-source-agreements --accept-package-agreements
```

(Sans `winget` : télécharger Git sur https://git-scm.com et Docker Desktop sur https://www.docker.com/products/docker-desktop/.)

Redémarrer si demandé, puis **lancer Docker Desktop** depuis le menu Démarrer :
accepter les conditions, garder l'option « Use WSL 2 », ignorer la connexion au compte (« Skip »).
Attendre que l'icône en bas à gauche indique **Engine running** (1 à 2 minutes la première fois).

**Vérification** (fermer et rouvrir PowerShell, en mode normal) :

```powershell
git --version
docker version
docker run --rm hello-world
```

Attendu : `docker version` affiche une partie **Client** (windows) **et** une partie **Server** (linux),
et `hello-world` affiche « Hello from Docker! ».

## Étape 3 — Récupérer le projet (2 min)

```powershell
cd $HOME\Documents
git clone https://github.com/Azurus41/SAE5012-SportsCMS.git
cd SAE5012-SportsCMS
Copy-Item .env.example .env
```

> Tant que la pull request #3 n'est pas fusionnée, ce guide et la fiche n'existent que sur la branche
> `docker/versions-et-hub`. Si `non-code\livrables\JLAS\07_fiche_oral.md` est absent après le clonage :
> `git switch docker/versions-et-hub`.

Ouvrir `.env` (`notepad .env`) et changer les deux mots de passe (`MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`)
par n'importe quelle valeur. Si les images ont été publiées sur Docker Hub, mettre aussi
`HUB_NAMESPACE=<identifiant Docker Hub d'Azur>` (lui demander).

## Étape 4 — Télécharger toutes les images à l'avance (5–10 min)

Images des TP :

```powershell
docker pull nginx:alpine
docker pull alpine
```

Images du projet Touchline. **Cas A** — les images sont publiées sur Docker Hub (`HUB_NAMESPACE` renseigné) :

```powershell
docker compose --profile back pull
```

**Cas B** — `pull` échoue sur `touchline-web` / `touchline-php` (« not found », « access denied ») :
les construire sur le PC (5 min de plus) :

```powershell
docker compose --profile back build
```

**Vérification** :

```powershell
docker images
```

Attendu : `nginx`, `alpine`, `mysql`, `phpmyadmin`, `touchline-web` et `touchline-php`.

## Étape 5 — Lancer Touchline et préparer la base (5 min)

```powershell
docker compose --profile back up -d --no-build
docker compose ps
```

Attendre que `db` soit `healthy` (relancer `docker compose ps` toutes les 10 s), puis installer le back
Symfony et créer les tables et les comptes de test :

```powershell
docker compose exec php composer install --no-interaction
docker compose exec php php bin/console doctrine:migrations:migrate -n
docker compose exec php php bin/console app:seed
```

**Vérification** dans le navigateur :
- http://localhost:8080 → le site Touchline s'affiche ;
- http://localhost:8081 → phpMyAdmin ; se connecter avec `MYSQL_USER` / `MYSQL_PASSWORD` du `.env` :
  la base `touchline` contient des tables.

Puis tout arrêter (les données sont gardées dans les volumes) :

```powershell
docker compose down
```

## Étape 6 — Fichier de la démo « volumes »

La démo copie un `index.html` dans un conteneur. Il est déjà dans le dépôt :

```powershell
Get-ChildItem non-code\livrables\JLAS\tp1-fichiers
```

Pendant l'oral, lancer les commandes de la partie volumes **depuis ce dossier**
(`cd non-code\livrables\JLAS\tp1-fichiers`).

## Étape 7 — Répétition générale (10 min)

Dérouler **toute** la fiche [`07_fiche_oral.md`](07_fiche_oral.md) une fois, du début à la fin, chronomètre en main.
Elle commence par un nettoyage, donc elle peut être rejouée autant de fois que nécessaire.

## Le jour de l'oral

1. Lancer Docker Desktop **5 minutes avant** et attendre « Engine running ».
2. Fermer le navigateur, VS Code et les logiciels gourmands, puis rouvrir un seul navigateur.
3. Ouvrir PowerShell dans le dossier du dépôt et la fiche à côté.
4. Plan B si quelque chose casse : les captures de `captures/` et les sorties dans `_sorties_tp1.txt` / `_sorties_tp2.txt`.

## Problèmes fréquents

| Symptôme | Solution |
|---|---|
| `docker` : « cannot find the file specified » / « daemon not running » | Docker Desktop n'est pas lancé ou pas encore prêt : attendre « Engine running ». |
| « port is already allocated » sur 8080 ou 8081 | Un conteneur des TP tourne encore : `docker ps`, puis `docker rm -f <nom>` ; ou `docker compose down`. |
| `db` reste `unhealthy` | `docker compose logs db` ; si les mots de passe du `.env` ont changé après le premier lancement : `docker compose down -v` (efface la base) puis relancer l'étape 5. |
| `composer install` très lent | Normal la première fois (téléchargement des paquets), 2 à 5 min. |
| WSL : « virtualisation désactivée » | Activer la virtualisation dans le BIOS. |
| Pas de droits administrateur | Impossible d'installer WSL / Docker : utiliser un autre PC. |
