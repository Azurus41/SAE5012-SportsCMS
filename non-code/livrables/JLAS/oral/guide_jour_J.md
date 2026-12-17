# Guide du jour J : oral Docker sur le PC d'Ewen

Toutes les manipulations, dans l'ordre. Une commande à la fois : on attend le résultat avant la suivante.
Le texte complet à dire est dans [`fiche_oral.md`](fiche_oral.md) ; ici, on garde l'idée clé de chaque étape.

---

## A. Avant de passer (10 min avant)

**1.** Brancher le PC sur secteur et fermer VS Code, les jeux et les onglets inutiles.

**2.** Lancer **Docker Desktop** et attendre **Engine running** en bas à gauche.

**3.** Ouvrir PowerShell dans le dossier du projet :

```powershell
cd "$HOME\OneDrive - stfelixlasalle\Documents\SAE 5012\SAE5012-SportsCMS"
```

**4.** Remettre Docker à zéro (sans toucher à la base). Des messages « No such… » ou « not found » sont normaux :

```powershell
docker compose --profile back down
docker rm -f web web1 web2 a1 a2 serveur_web
docker volume rm site
docker network rm reseau
```

**5.** Vérifier que la liste des conteneurs est vide :

```powershell
docker ps -a
```

**6.** Réveiller Docker juste avant de commencer (il se met en veille quand il ne sert pas) :

```powershell
docker run --rm hello-world
```

> **Ne rien télécharger le jour J** : pas de `docker pull`, pas de `preparer-oral.ps1` (il relance les téléchargements).
> Les images sont déjà sur le PC.

---

## B. La démonstration (10 min)

### 1. Pourquoi Docker — Azur (0:00 → 1:30)

```powershell
docker version --format "Client : {{.Client.Os}}  /  Serveur : {{.Server.Os}}"
```

- **On voit :** `Client : windows  /  Serveur : linux`
- **On dit :** même environnement pour tout le monde ; un conteneur partage le noyau de l'hôte, une VM embarque le sien.

### 2. WSL 2 — Ewen (1:30 → 2:30)

```powershell
wsl -l -v
```

- **On voit :** `docker-desktop` en version 2, `Running`. `Debian` peut être `Stopped`, c'est normal.
- **On dit :** Docker Desktop utilise WSL 2, un vrai noyau Linux dans Windows, qui marche sur toutes les éditions.

### 3. Images et conteneurs — Ewen (2:30 → 4:30)

```powershell
docker images
docker run -d --name web -p 8080:80 nginx:alpine
docker ps
```

- **Navigateur :** http://localhost:8080 → « Welcome to nginx! »
- **On dit :** l'image est la recette, le conteneur est le plat ; `-p 8080:80` relie le port du PC à celui du conteneur.

```powershell
docker stop web
docker start web
docker exec web nginx -v
docker rm -f web
```

- **On voit :** `nginx version: nginx/1.31…`, puis le conteneur est supprimé.

### 4. Volumes — Azur (4:30 → 6:30)

```powershell
docker run -d --name web1 -p 8081:80 -v site:/usr/share/nginx/html nginx:alpine
docker cp non-code\livrables\JLAS\tp1-fichiers\index.html web1:/usr/share/nginx/html/index.html
```

- **Navigateur :** http://localhost:8081 → notre page « TP Docker - persistance ».

On supprime le conteneur et on en crée un autre avec le même volume :

```powershell
docker rm -f web1
docker run -d --name web2 -p 8081:80 -v site:/usr/share/nginx/html nginx:alpine
```

- **Navigateur :** actualiser http://localhost:8081 → la page est toujours là.
- **On dit :** le conteneur est jetable, le volume garde les données. Notre base Touchline marche pareil.

```powershell
docker rm -f web2
docker volume rm site
```

### 5. Réseaux — Ewen (6:30 → 8:30)

```powershell
docker network create reseau
docker run -d --name a1 --network reseau alpine sleep 600
docker run -d --name a2 --network reseau alpine sleep 600
docker exec a1 ping -c 2 a2
```

- **On voit :** `2 packets transmitted, 2 packets received, 0% packet loss`
- **On dit :** a1 trouve a2 par son nom, grâce au DNS interne du réseau.

```powershell
docker run -d --name serveur_web --network reseau nginx:alpine
docker run --rm --network reseau alpine wget -qO- serveur_web
```

- **On voit :** le code HTML de la page nginx, sans aucun port ouvert sur le PC.

```powershell
docker rm -f a1 a2 serveur_web
docker network rm reseau
```

### 6. Touchline avec Docker Compose — Azur puis Ewen (8:30 → 10:00)

```powershell
docker compose --profile back up -d --no-build
docker compose ps
```

- **Durée :** environ 15 secondes. C'est le moment de parler (Azur).
- **On voit :** 4 services `Up` : `web`, `php`, `db` (`healthy`) et `phpmyadmin`.
- **Navigateur :** http://localhost:8080 → Touchline ; http://localhost:8081 → phpMyAdmin.
- **On dit :** un seul fichier décrit les 4 services ; PHP attend que MySQL soit prêt (healthcheck).

Ewen conclut et arrête tout :

```powershell
docker compose --profile back down
```

- **On dit :** les conteneurs sont supprimés, la base reste dans son volume. `--profile back` sert à arrêter aussi PHP.

---

## C. Si ça bloque

| Problème | Solution |
|---|---|
| « port is already allocated » | `docker ps`, puis `docker rm -f <nom du conteneur>`, et on relance. |
| « name is already in use » | `docker rm -f <nom>`, et on relance. |
| Le navigateur affiche l'ancienne page (nginx au lieu de Touchline) | **Ctrl + F5**, ou une fenêtre de navigation privée. |
| « cannot connect » ou « Internal Server Error » | Le moteur est arrêté : regarder Docker Desktop et attendre **Engine running**. |
| Tout est très lent | Gestionnaire des tâches → trier par mémoire → fermer le plus gourmand. |
| Une commande échoue encore | Ne pas insister : l'expliquer à l'oral et passer à la suivante. |

**Commandes interdites avant la fin de l'oral :** `docker system prune -a` (supprime les images) et `docker compose --profile back down -v` (supprime la base).

---

## D. Pour s'entraîner

1. Faire la partie A, puis la partie B, chronomètre en main.
2. Viser 9 min 30 pour garder une marge, et 5 minutes de parole chacun.
3. Recommencer : la partie A remet tout à zéro, on peut rejouer autant de fois qu'on veut.

| Essai | Durée totale | Ce qui a bloqué |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
