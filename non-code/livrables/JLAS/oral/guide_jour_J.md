# Oral Docker : guide du jour J

Démo sur le PC d'Ewen · 10 minutes · commandes à taper et phrases à dire

## Le déroulé en un coup d'œil

| Temps | Qui parle | Partie | L'idée à faire passer |
|---|---|---|---|
| 0:00 | **AZUR** | Pourquoi Docker | Le même environnement partout |
| 1:30 | **EWEN** | WSL 2 | Un Linux dans Windows |
| 2:30 | **EWEN** | Images et conteneurs | La recette et le plat |
| 4:30 | **AZUR** | Volumes | Une page PHP qui survit |
| 6:30 | **EWEN** | Réseaux | PHP se connecte à MySQL |
| 8:30 | **AZUR**, puis **EWEN** | Touchline | Tout lancer en une commande |
| 10:00 | **FIN** | Questions |  |

## Avant de passer (10 minutes avant)

**Le plus simple :** brancher le PC, double-cliquer sur **ORAL DOCKER** (Bureau du PC d'Ewen) et attendre « TOUT EST PRET ». Taper ensuite toutes les commandes dans cette fenêtre.

**Sinon, à la main :**

- [ ] Brancher le PC et fermer VS Code, les jeux et les onglets inutiles.

- [ ] Lancer **Docker Desktop** et attendre **Engine running**.

- [ ] Ouvrir **Windows PowerShell** (pas l'Invite de commandes), puis aller dans le projet :

```powershell
cd "$HOME\OneDrive - stfelixlasalle\Documents\SAE 5012\SAE5012-SportsCMS"
```

- [ ] Remettre Docker à zéro. Les erreurs « No such… » ou « not found » sont normales :

```powershell
docker compose --profile back down
docker rm -f -v web web1 web2 base
docker volume rm site
docker network rm reseau
```

- [ ] Vérifier que la liste est vide, puis réveiller Docker :

```powershell
docker ps -a
docker run --rm hello-world
```

**Ne rien télécharger le jour J :** pas de `docker pull`, pas de `preparer-oral.ps1`. Les images sont déjà là.

## La démonstration

Pour chaque étape : on tape la commande, on dit la phrase, on montre le résultat.

**Toujours faire Ctrl + F5 sur chaque page ouverte :** sinon Chrome peut réafficher une ancienne page.

## 1. Pourquoi Docker — AZUR (0:00 à 1:30)

**À dire :** « Bonjour, nous sommes Azur et Ewen. Notre SAÉ, Touchline, est un site d'articles sur le sport qui utilise nginx, PHP et MySQL. Docker range chaque logiciel, avec tout ce qu'il lui faut, dans une boîte appelée conteneur, qui fonctionne pareil sur tous les PC. »

**À dire :** « Une machine virtuelle contient un système complet, donc elle est lourde. Un conteneur partage le noyau de la machine : il est léger et démarre en une seconde. »

```powershell
docker version --format "Client : {{.Client.Os}}  /  Serveur : {{.Server.Os}}"
```

**À dire :** « Docker a deux parties. Le client, c'est la commande que je tape, sous Windows. Le serveur, c'est le moteur qui fait tourner les conteneurs, et lui est sous Linux. »

**À l'écran :** Client : windows / Serveur : linux

## 2. WSL 2 — EWEN (1:30 à 2:30)

```powershell
wsl -l -v
```

**À dire :** « Nos conteneurs ont besoin d'un noyau Linux, mais mon PC est sous Windows. La solution s'appelle WSL 2 : c'est un vrai Linux, fourni par Microsoft, qui tourne à l'intérieur de Windows. Docker Desktop l'utilise automatiquement. On le voit ici, sur la ligne docker-desktop, en version 2. »

**À l'écran :** docker-desktop : Running, version 2. Debian peut être Stopped, c'est normal.

## 3. Images et conteneurs — EWEN (2:30 à 4:30)

```powershell
docker images
```

**À dire :** « Une image, c'est une recette : un modèle qu'on ne modifie pas, téléchargé depuis Docker Hub. »

**À l'écran :** La liste des images : nginx, alpine, mysql, phpmyadmin, touchline…

```powershell
docker run -d --name web -p 8080:80 nginx:alpine
```

**À dire :** « docker run crée un conteneur à partir de l'image nginx, un serveur web. Si l'image est la recette, le conteneur est le plat. Je relie le port 8080 de mon PC au port 80 du conteneur. »

**Options :** `-d` : en arrière-plan. `--name web` : son nom. `-p 8080:80` : port du PC, puis port du conteneur.

**Navigateur :** Ouvrir **localhost:8080**, puis **Ctrl + F5** : « Welcome to nginx! »

```powershell
docker ps
```

**À dire :** « docker ps liste les conteneurs qui tournent. »

```powershell
docker stop web
docker start web
```

**À dire :** « Je peux l'arrêter, puis le relancer, sans rien réinstaller. »

```powershell
docker exec web nginx -v
```

**À dire :** « docker exec lance une commande dans le conteneur : nginx n'est pas installé sur mon PC, seulement dedans. »

**À l'écran :** nginx version: nginx/1.31…

```powershell
docker rm -f web
```

**À dire :** « Et je le supprime. L'image, elle, reste : je peux recréer un conteneur quand je veux. »

## 4. Volumes — AZUR (4:30 à 6:30)

**À dire :** « Un conteneur supprimé perd ses fichiers. Pour les garder, on utilise un volume : un stockage séparé, comme une clé USB qu'on branche dessus. »

```powershell
docker run -d --name web1 -p 8081:80 -v site:/app azurus41/touchline-php php -S 0.0.0.0:80 -t /app
```

**À dire :** « Je lance un conteneur PHP, avec l'image du back de Touchline, et je branche le volume « site » sur le dossier qu'il sert. »

**Options :** `-v site:/app` : nom du volume, puis dossier du conteneur. `php -S 0.0.0.0:80 -t /app` : le serveur web intégré à PHP sert le dossier /app.

```powershell
docker cp non-code\livrables\JLAS\tp1-fichiers\index.php web1:/app/index.php
```

**À dire :** « Je copie notre page PHP dans le volume. Elle affiche phpinfo, la configuration de PHP, et en haut l'état de la connexion à une base. »

**Navigateur :** Ouvrir **localhost:8081**, puis **Ctrl + F5** : bandeau **rouge** « Base de données non connectée », puis le tableau phpinfo (PHP Version 8.5).

**À dire :** « Le bandeau est rouge : il n'y a pas encore de base. Ewen va s'en occuper. »

```powershell
docker rm -f web1
docker run -d --name web2 -p 8081:80 -v site:/app azurus41/touchline-php php -S 0.0.0.0:80 -t /app
```

**À dire :** « Je supprime ce conteneur, puis j'en crée un nouveau, web2, avec le même volume. Je n'ai pas recopié la page. »

**Navigateur :** **Ctrl + F5** sur **localhost:8081** : la même page est toujours là.

**À dire :** « Le conteneur a changé, mais la page est restée. C'est pour ça que la base de Touchline est sur un volume. On garde web2 pour la suite. »

## 5. Réseaux — EWEN (6:30 à 8:30)

**À dire :** « Notre page a besoin d'une base de données. Pour que deux conteneurs se parlent, on les met sur le même réseau. »

```powershell
docker network create reseau
```

**À dire :** « Je crée un réseau privé, qui s'appelle simplement « reseau ». »

```powershell
docker run -d --name base --network reseau -e MYSQL_ROOT_PASSWORD=oral mysql:8.4
```

**À dire :** « Je lance MySQL sur ce réseau, sous le nom « base » ; l'option -e lui donne son mot de passe. Il met une vingtaine de secondes à démarrer. »

**Options :** `--network reseau` : branche le conteneur sur le réseau. `-e MYSQL_ROOT_PASSWORD=oral` : variable d'environnement, ici un mot de passe de démonstration.

```powershell
docker network connect reseau web2
```

**À dire :** « Je branche aussi notre conteneur PHP sur ce réseau, sans le redémarrer. »

```powershell
docker exec web2 ping -c 2 base
```

**À dire :** « web2 trouve la base par son nom, sans adresse IP, grâce au DNS intégré au réseau. »

**À l'écran :** 2 packets received, 0% packet loss

**Navigateur :** **Ctrl + F5** sur **localhost:8081** : bandeau **vert** « Connecté à la base MySQL « base » (version 8.4.13) ». S'il est encore rouge (Connection refused), MySQL démarre encore : attendre 10 secondes et refaire Ctrl + F5.

**À dire :** « Le bandeau est vert : PHP joint MySQL avec juste le nom « base », sans aucun port ouvert sur le PC. Dans Touchline, PHP joint la base de la même façon, avec le nom « db ». »

```powershell
docker rm -f -v web2 base
docker volume rm site
docker network rm reseau
```

**À dire :** « Je nettoie : les deux conteneurs, le volume, puis le réseau. »

**Options :** `-v` avec `docker rm` : supprime aussi le stockage interne que MySQL crée tout seul.

## 6. Touchline avec Docker Compose — AZUR puis EWEN (8:30 à 10:00)

```powershell
docker compose --profile back up -d --no-build
```

**Azur dit :** « Docker Compose décrit toute l'application dans un seul fichier et la lance en une commande : nginx pour le site, PHP pour le back, MySQL et phpMyAdmin. Le healthcheck fait attendre PHP jusqu'à ce que MySQL soit prêt. »

**Options :** `--profile back` : ajoute PHP. `--no-build` : utilise les images déjà téléchargées.

```powershell
docker compose ps
```

**Azur dit :** « Les quatre conteneurs tournent, et la base est indiquée healthy, donc en bonne santé. »

**À l'écran :** web, php, db (healthy) et phpmyadmin. Le démarrage prend environ 15 secondes.

**Navigateur :** **localhost:8080**, puis **Ctrl + F5** : Touchline. **localhost:8081**, puis **Ctrl + F5** : phpMyAdmin.

**Ewen dit :** « Ces images sont construites par GitHub Actions et publiées sur Docker Hub à chaque mise à jour du projet. »

```powershell
docker compose --profile back down
```

**Ewen dit :** « Une commande arrête tout, et la base est conservée dans son volume. Merci, nous sommes prêts pour vos questions. »

## Les mots à connaître

| Mot | En une phrase |
|---|---|
| **Image** | Le modèle prêt à l'emploi, qu'on ne modifie pas : la recette. |
| **Conteneur** | Une image en train de tourner : le plat. |
| **Docker Hub** | Le site où l'on télécharge et publie les images. |
| **Port** | La porte d'entrée : `8080:80` relie le PC au conteneur. |
| **Volume** | Le stockage qui reste quand le conteneur est supprimé. |
| **Réseau** | Ce qui permet aux conteneurs de se parler par leur nom. |
| **phpinfo** | Une page qui affiche toute la configuration de PHP. |
| **Compose** | Un fichier qui décrit toute l'application, une commande pour la lancer. |

## Si ça bloque

| Problème | Solution |
|---|---|
| **localhost:8080 n'affiche rien** | Aucun conteneur ne tourne : `docker ps`, puis relancer la commande `docker run` ou `up`. |
| **« port is already allocated »** | `docker ps`, puis `docker rm -f <nom>`, et on relance. |
| **« name is already in use »** | `docker rm -f <nom>`, et on relance. |
| **localhost:8081 affiche 404 Not Found** | La page n'est pas copiée : refaire le `docker cp`. |
| **Bandeau rouge « Connection refused »** | MySQL démarre encore : attendre 10 secondes, puis Ctrl + F5. |
| **« no configuration file provided »** | Mauvais dossier : refaire le `cd` de la page 1. |
| **Le navigateur affiche une ancienne page** | **Ctrl + F5**, ou une fenêtre de navigation privée. |
| **« cannot connect » ou « Internal Server Error »** | Regarder Docker Desktop et attendre **Engine running**. |
| **docker-desktop est Stopped** | Docker est en veille : `docker run --rm hello-world`, puis recommencer. |
| **Tout est très lent** | Gestionnaire des tâches, trier par mémoire, fermer le plus gourmand. |
| **Ça échoue encore** | Ne pas insister : l'expliquer à l'oral et passer à la suite. |

**Commandes interdites avant la fin de l'oral**

**Images :** `docker system prune -a` supprime toutes les images inutilisées.

**Base :** `docker compose --profile back down -v` supprime la base de données.

## Pour s'entraîner

Faire « Avant de passer », puis toute la démo, chronomètre en main. Viser **9 min 30**. Ne pas réciter : retenir l'idée, puis la dire avec ses mots.

| Essai | Durée totale | Azur / Ewen | Ce qui a bloqué |
|---|---|---|---|
| 1 |  |  |  |
| 2 |  |  |  |
| 3 |  |  |  |
| 4 |  |  |  |
