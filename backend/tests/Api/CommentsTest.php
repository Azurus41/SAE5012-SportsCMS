<?php

namespace App\Tests\Api;

class CommentsTest extends ApiTestCase
{
    public function testReplyIsAttachedToRootComment(): void
    {
        $article = $this->publishedArticle();
        $this->as('subscriber');
        $root = $this->json('POST', "/api/articles/{$article->id}/comments", ['text' => 'Belle analyse']);
        self::assertSame(201, $this->code());
        self::assertNull($root['parentId']);

        $reply = $this->json('POST', "/api/articles/{$article->id}/comments", ['text' => 'D’accord', 'parentId' => $root['id']]);
        self::assertSame($root['id'], $reply['parentId']);

        // Réponse à une réponse : rattachée au commentaire d'origine (un seul niveau de fil).
        $deep = $this->json('POST', "/api/articles/{$article->id}/comments", ['text' => 'Moi aussi', 'parentId' => $reply['id']]);
        self::assertSame($root['id'], $deep['parentId']);
    }

    public function testReplyToUnknownCommentIsRefused(): void
    {
        $article = $this->publishedArticle();
        $this->as('subscriber');
        $this->json('POST', "/api/articles/{$article->id}/comments", ['text' => 'Réponse', 'parentId' => 'c-inexistant']);
        self::assertSame(422, $this->code());
    }

    public function testOnlyAuthorOrAdminDeletesComment(): void
    {
        $article = $this->publishedArticle();
        $this->as('subscriber');
        $c = $this->json('POST', "/api/articles/{$article->id}/comments", ['text' => 'À supprimer']);

        $this->as('subscriber');
        $this->json('DELETE', "/api/comments/{$c['id']}");
        self::assertSame(403, $this->code());

        $this->as('admin');
        $this->json('DELETE', "/api/comments/{$c['id']}");
        self::assertSame(200, $this->code());
    }
}
