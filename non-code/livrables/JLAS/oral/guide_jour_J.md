# Oral Docker : guide du jour J

Démo sur le PC d'Ewen · 10 minutes · commandes à taper et phrases à dire

## Le déroulé en un coup d'œil

| Temps | Qui parle | Partie | L'idée à faire passer |
|---|---|---|---|
| 0:00 | **AZUR** | Pourquoi Docker | Le même environnement partout |
| 1:30 | **EWEN** | WSL 2 | Un Linux dans Windows |
| 2:30 | **EWEN** | Images et conteneurs | La recette et le plat |
| 4:30 | **AZUR** | Volumes | Les données survivent |
| 6:30 | **EWEN** | Réseaux | Ils se parlent par leur nom |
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
docker rm -f web web1 web2 a1 a2 serveur_web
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

**À dire :** « Bonjour, nous sommes Azur et Ewen. Pour notre SAÉ, nous développons Touchline, un site d'articles sur le sport. Il a besoin de nginx, de PHP et de MySQL. Si chacun les installe à sa façon, le site marche sur un PC et pas sur l'autre. Docker règle ce problème : il range chaque logiciel, avec tout ce qu'il lui faut, dans une boîte appelée conteneur. Cette boîte fonctionne pareil sur tous les PC. »

**À dire :** « La différence avec une machine virtuelle : la machine virtuelle contient un système complet, donc elle est lourde. Le conteneur partage le noyau du système qui l'héberge : il est léger et démarre en une seconde environ. »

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

**À dire :** « Voici les images déjà présentes sur mon PC. Une image, c'est comme une recette : un modèle qu'on ne modifie pas. On les télécharge depuis Docker Hub, la bibliothèque en ligne de Docker. »

**À l'écran :** La liste des images : nginx, alpine, mysql, phpmyadmin, touchline…

```powershell
docker run -d --name web -p 8080:80 nginx:alpine
```

**À dire :** « Avec docker run, je crée un conteneur à partir de l'image nginx, qui est un serveur web. Si l'image est la recette, le conteneur est le plat : c'est lui qui tourne vraiment. Un conteneur est isolé, donc je relie le port 8080 de mon PC à son port 80 pour pouvoir y accéder. »

**Options :** `-d` : en arrière-plan. `--name web` : son nom. `-p 8080:80` : port du PC, puis port du conteneur.

**Navigateur :** Ouvrir **localhost:8080**, puis **Ctrl + F5** : « Welcome to nginx! »

```powershell
docker ps
```

**À dire :** « docker ps affiche les conteneurs qui tournent. On retrouve le nôtre, avec son nom et ses ports. »

```powershell
docker stop web
docker start web
```

**À dire :** « Je peux l'arrêter, puis le relancer, sans rien réinstaller. »

```powershell
docker exec web nginx -v
```

**À dire :** « docker exec lance une commande à l'intérieur du conteneur. Ici, je demande la version de nginx. nginx n'est pas installé sur mon PC, il est seulement dans le conteneur. »

**À l'écran :** nginx version: nginx/1.31…

```powershell
docker rm -f web
```

**À dire :** « Et je le supprime. L'image, elle, reste : je peux recréer un conteneur quand je veux. »

## 4. Volumes — AZUR (4:30 à 6:30)

**À dire :** « On vient de voir qu'un conteneur se supprime facilement. Mais alors, que deviennent ses fichiers ? Ils disparaissent avec lui. Pour les garder, on utilise un volume : un espace de stockage séparé du conteneur, un peu comme une clé USB qu'on branche dessus. »

```powershell
docker run -d --name web1 -p 8081:80 -v site:/usr/share/nginx/html nginx:alpine
```

**À dire :** « Je crée un serveur web et je lui branche un volume nommé « site », à l'endroit où nginx range ses pages. »

**Options :** `-v site:/usr/share/nginx/html` : nom du volume, puis dossier du conteneur où on le branche.

```powershell
docker cp non-code\livrables\JLAS\tp1-fichiers\index.html web1:/usr/share/nginx/html/index.html
```

**À dire :** « docker cp copie notre page depuis le PC vers le conteneur. Comme ce dossier est le volume, la page est rangée dedans. »

**Navigateur :** Ouvrir **localhost:8081**, puis **Ctrl + F5** : « Page servie par nginx depuis un volume Docker »

```powershell
docker rm -f web1
docker run -d --name web2 -p 8081:80 -v site:/usr/share/nginx/html nginx:alpine
```

**À dire :** « Je supprime ce conteneur, puis j'en crée un nouveau, web2, avec le même volume. Je n'ai pas recopié la page. »

**Navigateur :** **Ctrl + F5** sur **localhost:8081** : la même page est toujours là.

**À dire :** « Le conteneur a changé, mais les données sont restées. C'est ce qu'on utilise pour la base de données de Touchline : on peut recréer MySQL sans perdre les articles. »

```powershell
docker rm -f web2
docker volume rm site
```

**À dire :** « Je nettoie : le conteneur, puis le volume. Un volume se supprime à part, justement pour éviter les accidents. »

## 5. Réseaux — EWEN (6:30 à 8:30)

**À dire :** « Une application utilise souvent plusieurs conteneurs, et ils doivent pouvoir se parler. Pour ça, on les met sur le même réseau. »

```powershell
docker network create reseau
```

**À dire :** « Je crée un réseau privé, qui s'appelle simplement « reseau ». »

```powershell
docker run -d --name a1 --network reseau alpine sleep 600
docker run -d --name a2 --network reseau alpine sleep 600
```

**À dire :** « J'y place deux petits conteneurs, a1 et a2. Alpine est un Linux de quelques mégaoctets. La commande sleep les garde allumés dix minutes, sinon ils s'arrêteraient tout de suite. »

```powershell
docker exec a1 ping -c 2 a2
```

**À dire :** « Depuis a1, j'appelle a2 directement par son nom, sans connaître son adresse IP. C'est Docker qui fait la correspondance, grâce à un DNS intégré au réseau. »

**À l'écran :** 2 packets received, 0% packet loss

```powershell
docker run -d --name serveur_web --network reseau nginx:alpine
docker run --rm --network reseau alpine wget -qO- serveur_web
```

**À dire :** « Cette fois, j'ajoute un serveur web sur le réseau, et un autre conteneur lui demande sa page. Je n'ai ouvert aucun port : le serveur est joignable par les conteneurs du réseau, pas depuis mon navigateur. Dans Touchline, PHP parle à la base de la même façon, avec le nom « db ». »

**Options :** `--rm` : le conteneur se supprime tout seul à la fin. `wget -qO-` : affiche la page reçue.

**À l'écran :** Le code HTML de la page « Welcome to nginx! »

```powershell
docker rm -f a1 a2 serveur_web
docker network rm reseau
```

**À dire :** « Je supprime les trois conteneurs, puis le réseau. »

## 6. Touchline avec Docker Compose — AZUR puis EWEN (8:30 à 10:00)

```powershell
docker compose --profile back up -d --no-build
```

**Azur dit :** « Jusqu'ici, on a tout lancé à la main, une commande par conteneur. Docker Compose décrit toute l'application dans un seul fichier et la lance en une seule commande. Touchline a quatre conteneurs : nginx pour le site, PHP pour le back, MySQL pour la base, et phpMyAdmin pour la consulter. PHP attend que MySQL soit vraiment prêt avant de démarrer : c'est le rôle du healthcheck. »

**Options :** `--profile back` : ajoute PHP. `--no-build` : utilise les images déjà téléchargées.

```powershell
docker compose ps
```

**Azur dit :** « Les quatre conteneurs tournent, et la base est indiquée healthy, donc en bonne santé. »

**À l'écran :** web, php, db (healthy) et phpmyadmin. Le démarrage prend environ 15 secondes.

**Navigateur :** **localhost:8080**, puis **Ctrl + F5** : Touchline. **localhost:8081**, puis **Ctrl + F5** : phpMyAdmin.

**Ewen dit :** « Ces images, on ne les construit pas sur ce PC. À chaque mise à jour de la branche principale sur GitHub, GitHub Actions les construit et les publie sur Docker Hub. Il suffit ensuite de les télécharger. »

```powershell
docker compose --profile back down
```

**Ewen dit :** « Une seule commande arrête et supprime tous les conteneurs. La base de données est conservée, parce qu'elle est dans un volume. Merci de nous avoir écoutés, nous sommes prêts pour vos questions. »

## Les mots à connaître

| Mot | En une phrase |
|---|---|
| **Image** | Le modèle prêt à l'emploi, qu'on ne modifie pas : la recette. |
| **Conteneur** | Une image en train de tourner : le plat. |
| **Docker Hub** | Le site où l'on télécharge et publie les images. |
| **Port** | La porte d'entrée : `8080:80` relie le PC au conteneur. |
| **Volume** | Le stockage qui reste quand le conteneur est supprimé. |
| **Réseau** | Ce qui permet aux conteneurs de se parler par leur nom. |
| **Compose** | Un fichier qui décrit toute l'application, une commande pour la lancer. |

## Si ça bloque

| Problème | Solution |
|---|---|
| **localhost:8080 n'affiche rien** | Aucun conteneur ne tourne : `docker ps`, puis relancer la commande `docker run` ou `up`. |
| **« port is already allocated »** | `docker ps`, puis `docker rm -f <nom>`, et on relance. |
| **« name is already in use »** | `docker rm -f <nom>`, et on relance. |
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
