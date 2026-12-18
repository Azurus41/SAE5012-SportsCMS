# Fiche de l'oral Docker (R508) : commandes et texte à dire

**Règles de l'oral** : 10 minutes maximum, temps de parole égal entre Azur et Ewen (5 min chacun), démonstration en direct
sur une machine, diaporama d'appui `support_oral_Docker.pptx` remis à l'enseignant.

**Comment lire cette fiche** : les commandes se copient-collent dans PowerShell, **ouvert à la racine du dépôt**, dans l'ordre.
Le texte en italique est à dire pendant que la commande tourne. Une commande par ligne, sans `cd` ni installation pendant l'oral.

## Ce qui a été simplifié par rapport aux TP

| Avant (TP) | Pendant l'oral | Gain |
|---|---|---|
| `docker exec -it nginx-web sh`, puis `nginx -v`, puis `exit` | `docker exec web nginx -v` | pas de terminal interactif à quitter |
| `cd` dans `tp1-fichiers` puis `docker cp index.html …` | `docker cp` de `index.php` avec le chemin complet, depuis la racine | pas de changement de dossier |
| Une page HTML statique servie par nginx | Une page PHP qui affiche `phpinfo()` et l'état de la connexion à MySQL | on montre PHP et une vraie base de données |
| Deux réseaux (`mon_reseau`, `mon_reseau_web`) | Un seul réseau `reseau` : PHP y joint MySQL par son nom | la connexion se voit dans le navigateur |
| Nettoyage à la main avant l'oral | Script `preparer-oral.ps1` | une commande |
| Noms longs (`nginx-web`, `alpine1`) | Noms courts (`web`, `web1`, `web2`, `base`) | moins de fautes de frappe |

## 5 minutes avant de passer

```powershell
powershell -ExecutionPolicy Bypass -File non-code\livrables\JLAS\oral\preparer-oral.ps1
```

Le script vérifie que Docker répond, télécharge toutes les images et supprime les restes des répétitions.
**Sur le PC d'Ewen, déjà prêt : ne pas lancer ce script** (il retélécharge les images). Utiliser le lanceur ORAL DOCKER du Bureau.
Ensuite : ouvrir le diaporama, un navigateur, et fermer VS Code et les logiciels gourmands.

PC pas encore prêt ? Suivre d'abord [`installation_poste_oral.md`](installation_poste_oral.md).

## 0:00 – 1:30 · Azur : pourquoi Docker (diapos 1 à 3)

*« Bonjour, nous sommes Azur et Ewen. Pour notre SAÉ, nous développons Touchline, un CMS de data storytelling sportif. Dès le départ, il fallait que nos deux ordinateurs et le serveur fassent tourner exactement les mêmes versions de nginx, PHP et MySQL : c'est ce que Docker nous apporte. »*

*« Une machine virtuelle embarque un système complet avec son propre noyau : elle isole très bien, mais elle est lourde et lente à démarrer. Un conteneur partage le noyau de la machine hôte : il démarre en une seconde et ne pèse que quelques mégaoctets. »*

```powershell
docker version --format "Client : {{.Client.Os}}  /  Serveur : {{.Server.Os}}"
```

*« On voit l'architecture client-serveur : le client Docker tourne sous Windows, le moteur, lui, tourne sous Linux. »*

## 1:30 – 2:30 · Ewen : installation avec WSL 2 (diapo 4)

```powershell
wsl -l -v
```

*« Ce Linux, c'est WSL 2, le sous-système Linux de Windows. Sur Windows Famille, il n'y a pas Hyper-V : Docker Desktop utilise donc WSL 2. On a installé Debian, puis Docker Desktop. La principale difficulté a été la place disque : les disques virtuels de WSL grossissent vite. »*

## 2:30 – 4:30 · Ewen : images et conteneurs (diapos 5 et 6)

```powershell
docker images
docker run -d --name web -p 8080:80 nginx:alpine
docker ps
```

*« Une image est un modèle en lecture seule, comme une recette. Le conteneur est une instance de cette image qui tourne. L'option tiret d le lance en arrière-plan, tiret p 8080:80 relie le port 8080 de notre PC au port 80 du conteneur, qui sinon est isolé. »*

Navigateur : **http://localhost:8080** → page « Welcome to nginx ».

```powershell
docker stop web
docker start web
docker exec web nginx -v
docker rm -f web
```

*« On peut arrêter et relancer le conteneur, exécuter une commande dedans avec docker exec, puis le supprimer. Tout cela se voit aussi dans l'onglet Containers de Docker Desktop. »*

## 4:30 – 6:30 · Azur : volumes et persistance (diapo 7)

```powershell
docker run -d --name web1 -p 8081:80 -v site:/app azurus41/touchline-php php -S 0.0.0.0:80 -t /app
docker cp non-code\livrables\JLAS\tp1-fichiers\index.php web1:/app/index.php
```

Navigateur : **http://localhost:8081**, puis **Ctrl + F5** → bandeau rouge « Base de données non connectée », puis le tableau `phpinfo()`.

*« On lance un conteneur PHP, avec l'image du back de Touchline, et on branche un volume nommé « site » sur le dossier qu'il sert. On y copie notre page PHP : elle affiche phpinfo, toute la configuration de PHP, et en haut l'état de la connexion à une base. Le bandeau est rouge, car il n'y a pas encore de base. »*

```powershell
docker rm -f web1
docker run -d --name web2 -p 8081:80 -v site:/app azurus41/touchline-php php -S 0.0.0.0:80 -t /app
```

Navigateur : **Ctrl + F5** sur **http://localhost:8081** → la page est toujours là.

*« Le premier conteneur est supprimé, mais un nouveau conteneur qui monte le même volume retrouve la page. Sans volume, le fichier serait parti avec le conteneur : sa couche d'écriture disparaît quand on le supprime. C'est pour ça que notre base de données Touchline est sur un volume. On garde web2 pour la suite. »*

## 6:30 – 8:30 · Ewen : réseaux et connexion à la base (diapo 8)

```powershell
docker network create reseau
docker run -d --name base --network reseau -e MYSQL_ROOT_PASSWORD=oral mysql:8.4
docker network connect reseau web2
docker exec web2 ping -c 2 base
```

*« On crée un réseau de type bridge et on y lance MySQL sous le nom « base » ; l'option -e lui passe son mot de passe. On branche ensuite notre conteneur PHP sur le même réseau. Il trouve la base par son nom : un réseau créé par nous fournit un DNS interne, ce que le réseau par défaut ne fait pas. »*

Navigateur : **Ctrl + F5** sur **http://localhost:8081** → bandeau vert « Connecté à la base MySQL « base » (version 8.4.13) ». Encore rouge (« Connection refused ») : MySQL démarre encore (15 à 20 s), refaire Ctrl + F5.

*« Le bandeau est vert : PHP s'est connecté à MySQL avec juste le nom « base », sans publier aucun port de la base sur notre PC. C'est exactement comme ça que, dans Touchline, PHP joint la base de données : avec le nom « db ». »*

```powershell
docker rm -f -v web2 base
docker volume rm site
docker network rm reseau
```

## 8:30 – 10:00 · Azur puis Ewen : Touchline avec docker compose (diapos 9 et 10)

Azur :

```powershell
docker compose --profile back up -d --no-build
docker compose ps
```

*« Tout ce qu'on vient de faire à la main, docker compose le décrit dans un seul fichier : quatre services, nginx pour le front, PHP 8.5 pour le back Symfony, MySQL 8.4 et phpMyAdmin, avec leurs ports, leurs volumes et le réseau. Les mots de passe sont dans un fichier .env qui n'est pas versionné, et PHP attend que MySQL réponde grâce à un healthcheck. »*

Navigateur : **http://localhost:8080** (Touchline) et **http://localhost:8081** (phpMyAdmin).

Ewen :

*« Les images ne sont pas construites ici : à chaque push sur GitHub, GitHub Actions les construit et les publie sur Docker Hub. N'importe quel poste les récupère avec docker compose pull. »* Montrer https://hub.docker.com/u/azurus41.

```powershell
docker compose --profile back down
```

*« La commande down arrête et supprime les conteneurs et le réseau, mais garde les volumes : la base de données est conservée. On remet le profil « back », comme au démarrage, sinon le conteneur PHP resterait allumé. Merci, nous sommes prêts pour vos questions. »*

## Plan B

- Une commande échoue : passer à la suivante et montrer la capture correspondante dans le diaporama.
- Docker ne démarre pas : dérouler le diaporama et montrer les sorties réelles enregistrées dans `_sorties_tp1.txt` et `_sorties_tp2.txt`.
- Port déjà pris : relancer `preparer-oral.ps1`, ou remplacer 8080 par 8090 dans la commande.

## Questions probables

| Question | Réponse courte |
|---|---|
| Avantage de Docker pour un dev / chef de projet ? | Le même environnement pour tout le monde et partout ; installation en une commande ; on change une brique (version de PHP) sans toucher au reste. |
| Image ou conteneur ? | L'image est un modèle en lecture seule, en couches ; le conteneur en est une instance qui tourne, avec une couche d'écriture. |
| Le registre ? | Un dépôt d'images (Docker Hub) : `pull` pour récupérer, `push` pour publier. |
| Pourquoi `-p 8080:80` ? | Le port 8080 de l'hôte est relié au port 80 du conteneur, qui est isolé sinon. |
| VM ou conteneur, sécurité ? | La VM isole plus fort (noyau séparé) ; le conteneur partage le noyau de l'hôte mais est bien plus léger et rapide. |
| WSL ? | Le sous-système Windows pour Linux : un vrai noyau Linux dans une VM légère, utilisé par Docker Desktop. |
| Tout arrêter et effacer ? | `docker stop $(docker ps -q)` puis `docker system prune -a` (conteneurs, réseaux, images). Les volumes nommés, comme la base, restent : il faut `docker volume prune -a` pour les effacer. **À ne pas lancer avant l'oral.** |
| `docker compose --profile back down -v` ? | Supprime aussi les volumes, donc la base de données. |
| Pourquoi un Dockerfile en deux étapes ? | Node ne sert qu'à construire le front ; l'image finale ne garde que nginx et les fichiers statiques. |
| COPY ou volume ? | COPY fige le fichier dans l'image à la construction ; un volume est monté à l'exécution et persiste. |
| Pourquoi Alpine ? | Une distribution de quelques Mo : images plus petites, moins de failles possibles. |
| À quoi sert le healthcheck ? | PHP ne démarre que quand MySQL répond vraiment, pas seulement quand son conteneur est lancé. |
| Où sont les mots de passe ? | Dans `.env`, ignoré par Git ; `.env.example` sert de modèle. Sur GitHub, dans les secrets Actions. |
| Pourquoi ces versions ? | Ce sont les branches maintenues : nginx 1.30 stable, Node 24 LTS, PHP 8.5, MySQL 8.4 LTS. La démo affiche nginx 1.31 car `nginx:alpine` suit la dernière version ; Touchline fixe `nginx:1.30-alpine`. |
| Pourquoi le bandeau est d'abord rouge ? | La page cherche une base nommée « base » ; elle n'existe pas encore, et `web2` n'est pas encore sur le réseau. |
| Un mot de passe dans la commande ? | C'est une base de démonstration jetable. Dans Touchline, les mots de passe sont dans `.env`, jamais dans le code. |
| À quoi sert `-v` dans `docker rm -f -v` ? | MySQL crée son propre volume anonyme ; `-v` le supprime avec le conteneur. |
