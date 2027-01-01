<?php

namespace App\Tests\Api;

// Qui a noté et qui a signalé ne doit pas sortir de l'API publique.
class PrivacyTest extends ApiTestCase
{
    public function testReportsAreOnlySentToAdmin(): void
    {
        $id = $this->publishedArticle()->id;
        $reporter = $this->as('subscriber');
        $answer = $this->json('POST', "/api/articles/$id/reports", ['reason' => 'Motif confidentiel']);
        self::assertSame(200, $this->code());
        self::assertSame([], $answer['reports']);

        foreach (['author', 'editor'] as $role) {
            $this->as($role);
            self::assertSame([], $this->json('GET', "/api/articles/$id")['reports'], $role);
        }

        $this->as('admin');
        $reports = $this->json('GET', "/api/articles/$id")['reports'];
        self::assertContains($reporter->getId(), array_column($reports, 'userId'));
        $listed = array_column($this->json('GET', '/api/articles'), null, 'id');
        self::assertContains('Motif confidentiel', array_column($listed[$id]['reports'], 'reason'));

        // Visiteur : ni la liste ni le détail ne les contiennent.
        $this->client->getCookieJar()->clear();
        foreach (['/api/articles', "/api/articles/$id"] as $uri) {
            $this->json('GET', $uri);
            self::assertSame(200, $this->code());
            self::assertStringNotContainsString('Motif confidentiel', (string) $this->client->getResponse()->getContent());
        }
    }

    public function testRatingsOnlyIdentifyTheirOwner(): void
    {
        $article = $this->publishedArticle();
        $id = $article->id;
        $block = $article->blocks->first()->uid;
        $uri = "/api/articles/$id/ratings";

        $first = $this->as('subscriber');
        $this->json('PUT', "/api/articles/$id/blocks/$block/rating", ['value' => 2]);
        self::assertSame(200, $this->code());
        $second = $this->as('subscriber');
        $mine = array_values(array_filter($this->json('PUT', "/api/articles/$id/blocks/$block/rating", ['value' => 5]), fn ($r) => null !== $r['userId']));
        self::assertCount(1, $mine);
        self::assertSame([$second->getId(), 5], [$mine[0]['userId'], $mine[0]['value']]);
        self::assertStringNotContainsString($first->getId(), (string) $this->client->getResponse()->getContent());

        // Visiteur : les notes comptent toujours, sans identifiant.
        $this->client->getCookieJar()->clear();
        $ratings = $this->json('GET', $uri);
        self::assertGreaterThanOrEqual(2, \count($ratings));
        self::assertSame([null], array_values(array_unique(array_column($ratings, 'userId'))));
    }
}
