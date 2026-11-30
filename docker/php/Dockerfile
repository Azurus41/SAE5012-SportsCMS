# PHP-FPM pour le back Symfony (API + back-office).
# OPcache est intégré à PHP depuis la 8.5 : inutile de l'installer.
FROM php:8.5-fpm-alpine

RUN apk add --no-cache icu-dev libzip-dev git unzip \
 && docker-php-ext-install pdo_mysql intl zip

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/backend
