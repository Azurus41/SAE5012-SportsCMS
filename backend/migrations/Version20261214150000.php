<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\DBAL\Types\Types;
use Doctrine\Migrations\AbstractMigration;

// Réinitialisation du mot de passe par e-mail : empreinte du jeton et date d'expiration.
final class Version20261214150000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Jeton de réinitialisation du mot de passe (empreinte SHA-256, expiration)';
    }

    public function up(Schema $schema): void
    {
        $user = $schema->getTable('app_user');
        $user->addColumn('reset_token_hash', Types::STRING, ['length' => 64, 'notnull' => false]);
        $user->addColumn('reset_expires_at', Types::DATETIME_IMMUTABLE, ['notnull' => false]);
        $user->addIndex(['reset_token_hash'], 'idx_user_reset_token');
    }

    public function down(Schema $schema): void
    {
        $user = $schema->getTable('app_user');
        $user->dropIndex('idx_user_reset_token');
        $user->dropColumn('reset_token_hash');
        $user->dropColumn('reset_expires_at');
    }
}
