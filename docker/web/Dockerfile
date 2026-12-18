# Étape 1 : construction du front React (Vite).
# Image de départ : Node 24, version légère Alpine ; on nomme l'étape « build »
FROM node:24-alpine AS build
# Dossier de travail dans le conteneur
WORKDIR /app
# Copie d'abord la liste des dépendances (garde l'installation en cache)
COPY package.json package-lock.json ./
# Installe les dépendances, exactement les versions du package-lock
RUN npm ci --no-audit --no-fund
# Copie tout le code du front
COPY . .
# Paramètre de construction : adresse de l'API (vide = même serveur)
ARG VITE_API_URL=""
# Le passe à Vite sous forme de variable d'environnement
ENV VITE_API_URL=${VITE_API_URL}
# Construit le site : fichiers HTML, CSS et JS dans /app/dist
RUN npm run build

# Étape 2 : serveur web nginx (fichiers statiques + relais /api vers PHP-FPM).
# Repart de zéro avec nginx : Node n'est pas gardé dans l'image finale
FROM nginx:1.30-alpine
# Récupère seulement le site construit à l'étape « build »
COPY --from=build /app/dist /usr/share/nginx/html
# Indique que nginx écoute sur le port 80 (ouvert par -p ou ports:)
EXPOSE 80
