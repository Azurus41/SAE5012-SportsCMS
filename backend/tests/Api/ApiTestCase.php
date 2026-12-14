<?php

namespace App\Tests\Api;

use App\Entity\Article;
use App\Entity\User;
use App\Service\Ids;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

// Outils communs : client HTTP de test, création de comptes, appels JSON.
abstract class ApiTestCase extends WebTestCase
{
    protected KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
    }

    protected function em(): EntityManagerInterface
    {
        return static::getContainer()->get(EntityManagerInterface::class);
    }

    protected function makeUser(string $role = 'subscriber', string $password = 'motdepasse-solide'): User
    {
        $user = new User(Ids::make('u'), Ids::make('t').'@touchline.test', 'Test '.$role, $role);
        $hasher = static::getContainer()->get('security.user_password_hasher');
        $user->setPassword($hasher->hashPassword($user, $password));
        $this->em()->persist($user);
        $this->em()->flush();

        return $user;
    }

    protected function as(string $role): User
    {
        $user = $this->makeUser($role);
        $this->client->loginUser($user);

        return $user;
    }

    protected function json(string $method, string $uri, ?array $body = null): array|bool|null
    {
        $this->client->request($method, $uri, server: ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'],
            content: null === $body ? null : json_encode($body));
        $content = $this->client->getResponse()->getContent();

        return '' === $content ? null : json_decode($content, true);
    }

    protected function code(): int
    {
        return $this->client->getResponse()->getStatusCode();
    }

    protected function publishedArticle(): Article
    {
        $a = $this->em()->getRepository(Article::class)->findOneBy(['status' => 'published']);
        self::assertNotNull($a, 'fixtures/seed.json doit contenir un article publié.');

        return $a;
    }
}
