# Fiche de l'oral Docker (R508) — à garder à côté du clavier

**Règles de l'oral** : 10 minutes maximum, temps de parole égal entre Azur et Ewen, démonstration en direct
sur une machine, diaporama d'appui [`08_support_oral_Docker.pptx`](08_support_oral_Docker.pptx) remis à l'enseignant (11 diapos, la dernière contient les questions probables).

PC pas encore prêt ? Suivre d'abord [`00_installation_poste_oral.md`](00_installation_poste_oral.md).

**Comment lire cette fiche** : chaque bloc de code se copie-colle tel quel dans PowerShell, dans l'ordre.
Les lignes qui commencent par `#` sont des remarques, pas des commandes. « À dire » = la phrase clé à prononcer.

## Avant de passer (5 min avant)

```powershell
# 1. Lancer Docker Desktop et attendre « Engine running »
docker version                                # client Windows / serveur Linux
# 2. Tout récupérer à l'avance : aucun téléchargement pendant l'oral
docker pull nginx:alpine
docker pull alpine
cd $HOME\Documents\SAE5012-SportsCMS          # dossier du dépôt
# 3. Nettoyer les restes des répétitions
docker rm -f nginx-web web1 web2 alpine1 alpine2 serveur_web client 2>$null
docker volume rm site-web 2>$null
docker network rm mon_reseau mon_reseau_web 2>$null
```

Fermer le navigateur, VS Code et les logiciels gourmands. Plan B : les captures du dossier `captures/` et les
fichiers `_sorties_tp1.txt` et `_sorties_tp2.txt`.

## Déroulé et commandes à copier-coller

### 0:00 – 2:30 · Azur — contexte, VM contre Docker
```powershell
docker version
```
À dire : le client est sous Windows et le serveur (Engine) sous Linux dans WSL 2 : c'est une architecture client-serveur.
Une image est un modèle en lecture seule, un conteneur en est une instance qui tourne.

### 2:30 – 4:00 · Ewen — installation avec WSL 2
```powershell
wsl -l -v
```
À dire : Windows Famille n'a pas Hyper-V, donc le moteur tourne dans WSL 2. Difficultés : place disque, fichiers VHD qui grossissent.

### 4:00 – 6:00 · Ewen — images et conteneurs
```powershell
docker images
docker run -d --name nginx-web -p 8080:80 nginx:alpine
docker ps
# navigateur : http://localhost:8080  → page « Welcome to nginx »
docker stop nginx-web
docker ps -a
docker start nginx-web
docker exec -it nginx-web sh          # puis : nginx -v ; exit
docker rm -f nginx-web
```
Montrer le même conteneur dans l'onglet Containers de Docker Desktop.

### 6:00 – 7:30 · Azur — volumes et persistance
```powershell
cd non-code\livrables\JLAS\tp1-fichiers        # là où se trouve index.html
docker volume create site-web
docker run -d --name web1 -p 8081:80 -v site-web:/usr/share/nginx/html nginx:alpine
docker cp index.html web1:/usr/share/nginx/html/index.html
# navigateur : http://localhost:8081 → notre page
docker rm -f web1
docker run -d --name web2 -p 8081:80 -v site-web:/usr/share/nginx/html nginx:alpine
# navigateur : la page est toujours là
docker rm -f web2
docker volume rm site-web
cd ..\..\..\..                                   # retour à la racine du dépôt
```
À dire : sans volume, le fichier copié disparaît avec la couche d'écriture du conteneur.

### 7:30 – 9:00 · Ewen — réseaux
```powershell
docker network create mon_reseau
docker network ls                                     # pilote : bridge
docker run -dit --name alpine1 --network mon_reseau alpine
docker run -dit --name alpine2 --network mon_reseau alpine
docker exec alpine1 ping -c 3 alpine2

docker network create mon_reseau_web
docker run -d --name serveur_web --network mon_reseau_web nginx:alpine
docker run -it --rm --name client --network mon_reseau_web alpine sh
#   / # apk add curl
#   / # curl http://serveur_web
#   / # exit
docker rm -f alpine1 alpine2 serveur_web
docker network rm mon_reseau mon_reseau_web
```
À dire : un réseau bridge créé par nous fournit un DNS interne (résolution par nom), ce que le bridge par défaut ne fait pas.

### 9:00 – 10:00 · Azur + Ewen — Touchline avec docker compose
```powershell
docker compose --profile back up -d --no-build
docker compose ps
# navigateur : http://localhost:8080 (Touchline) et http://localhost:8081 (phpMyAdmin)
docker compose down          # les volumes db-data et uploads sont conservés
```
À dire : 4 services (web = nginx 1.30 avec le front construit sous Node 24, php = PHP 8.5-FPM, db = MySQL 8.4 LTS,
phpmyadmin = 5.2), mots de passe dans `.env` non versionné, healthcheck MySQL avant PHP, images publiées
sur Docker Hub par GitHub Actions à chaque push sur `main`.
Montrer https://hub.docker.com/u/azurus41 (`touchline-web` et `touchline-php`) et l'onglet Actions du dépôt GitHub.

Attention : l'oral de nginx-web utilise le port 8080 et phpMyAdmin le 8081. Faire la partie compose en dernier,
une fois tous les conteneurs des TP supprimés.

## Questions probables

| Question | Réponse courte |
|---|---|
| Avantage de Docker pour un dev / chef de projet ? | Le même environnement pour tout le monde et partout ; installation en une commande ; on change une brique (version de PHP) sans toucher au reste. |
| Image ou conteneur ? | L'image est un modèle en lecture seule, en couches ; le conteneur en est une instance qui tourne, avec une couche d'écriture. |
| Le registre ? | Un dépôt d'images (Docker Hub) : `pull` pour récupérer, `push` pour publier. |
| Pourquoi `-p 8080:80` ? | Le port 8080 de l'hôte est relié au port 80 du conteneur, qui est isolé sinon. |
| VM ou conteneur, sécurité ? | La VM isole plus fort (noyau séparé) ; le conteneur partage le noyau de l'hôte mais est bien plus léger et rapide. |
| WSL ? | Le sous-système Windows pour Linux : un vrai noyau Linux dans une VM légère, utilisé par Docker Desktop. |
| Tout arrêter et effacer ? | `docker stop $(docker ps -q)` puis `docker system prune -a --volumes`. |
| `docker compose down -v` ? | Supprime aussi les volumes, donc la base de données. |
| Pourquoi un Dockerfile en deux étapes ? | Node ne sert qu'à construire le front ; l'image finale ne garde que nginx et les fichiers statiques. |
| COPY ou volume ? | COPY fige le fichier dans l'image à la construction ; un volume est monté à l'exécution et persiste. |
| Pourquoi Alpine ? | Une distribution de quelques Mo : images plus petites, moins de failles possibles. |
| À quoi sert le healthcheck ? | PHP ne démarre que quand MySQL répond vraiment, pas seulement quand son conteneur est lancé. |
| Où sont les mots de passe ? | Dans `.env`, ignoré par Git ; `.env.example` sert de modèle. Sur GitHub, dans les secrets Actions. |
| Pourquoi ces versions ? | Ce sont les branches maintenues : nginx 1.30 stable, Node 24 LTS, PHP 8.5, MySQL 8.4 LTS. |
