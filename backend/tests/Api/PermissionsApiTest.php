<?php

namespace App\Tests\Api;

// Les droits du sujet, vérifiés de bout en bout sur l'API.
class PermissionsApiTest extends ApiTestCase
{
    public function testVisitorCannotCreateArticle(): void
    {
        $this->json('POST', '/api/articles', ['title' => 'x']);
        self::assertSame(401, $this->code());
    }

    public function testSubscriberCannotCreateArticle(): void
    {
        $this->as('subscriber');
        $this->json('POST', '/api/articles', ['title' => 'x']);
        self::assertSame(403, $this->code());
    }

    public function testOnlyProviderOrAdminManageDatasets(): void
    {
        $this->as('author');
        $this->json('POST', '/api/datasets', ['name' => 'x', 'url' => '/x.csv', 'variables' => [['name' => 'a', 'kind' => 'numeric']]]);
        self::assertSame(403, $this->code());
    }

    public function testOnlyDesignerOrAdminEditThemes(): void
    {
        $this->as('editor');
        $this->json('PUT', '/api/themes', ['scope' => 'site', 'target' => null, 'values' => ['accent' => '#ff0000']]);
        self::assertSame(403, $this->code());
    }

    public function testAdminAreaRequiresAdmin(): void
    {
        $this->as('editor');
        $this->client->request('GET', '/admin');
        self::assertSame(403, $this->code());
    }
}
