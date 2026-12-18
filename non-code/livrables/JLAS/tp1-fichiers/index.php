<?php
// Page de la démo Docker (oral R508) : état de la connexion à MySQL, puis phpinfo().
// La base « base » est un conteneur MySQL lancé pendant la démo ; mot de passe de démonstration uniquement.
try {
    $pdo = new PDO('mysql:host=base;port=3306', 'root', 'oral', [PDO::ATTR_TIMEOUT => 3]);
    $version = $pdo->query('SELECT VERSION()')->fetchColumn();
    $etat = 'Connecté à la base MySQL « base » (version ' . htmlspecialchars($version) . ')';
    $couleur = '#1a7f37';
} catch (Throwable $e) {
    $etat = 'Base de données non connectée : ' . htmlspecialchars($e->getMessage());
    $couleur = '#b42318';
}
?>
<div style="font:bold 22px Arial,sans-serif;color:#fff;background:<?= $couleur ?>;padding:18px 24px;text-align:center">
  <?= $etat ?>
</div>
<?php phpinfo(); ?>
