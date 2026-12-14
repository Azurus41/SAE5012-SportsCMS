<?php

use Symfony\Component\Dotenv\Dotenv;

require dirname(__DIR__).'/vendor/autoload.php';

(new Dotenv())->bootEnv(dirname(__DIR__).'/.env');

// Base SQLite neuve à chaque lancement, construite par les vraies migrations (même chemin qu'en production).
$root = dirname(__DIR__);
@unlink($root.'/var/test.db');
// Caches du proxy et compteurs des limiteurs (inscriptions, mot de passe oublié) remis à zéro.
(new Symfony\Component\Filesystem\Filesystem())->remove($root.'/var/cache/test/pools');
passthru(sprintf('php %s/bin/console doctrine:migrations:migrate -n -q --env=test', escapeshellarg($root)), $code);
if (0 === $code) {
    // Articles, jeux de données et comptes de démonstration (fixtures/seed.json).
    passthru(sprintf('php %s/bin/console app:seed -n -q --env=test', escapeshellarg($root)), $code);
}
if (0 !== $code) {
    exit('Base de test impossible à préparer.'.\PHP_EOL);
}
