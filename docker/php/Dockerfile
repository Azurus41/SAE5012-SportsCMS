# PHP-FPM pour le back Symfony (API + back-office).
# OPcache est intégré à PHP depuis la 8.5 : inutile de l'installer.
# Image de départ : PHP 8.5 en mode FPM, version légère Alpine
FROM php:8.5-fpm-alpine

# Installe les outils système, puis les extensions PHP :
# pdo_mysql (connexion à MySQL), intl (langues, dates), zip
RUN apk add --no-cache icu-dev libzip-dev git unzip \
 && docker-php-ext-install pdo_mysql intl zip

# Récupère Composer (gestionnaire de paquets PHP) depuis son image officielle
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Dossier de travail : là où le code du back est monté
WORKDIR /var/www/backend
