<?php

namespace App\Tests\Api;

use App\Entity\Dataset;
use App\Service\Ids;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class ProxyApiTest extends ApiTestCase
{
    private function dataset(string $url, ?string $keyEnv = 'FOOTBALL_DATA_KEY', bool $proxy = true): Dataset
    {
        $ds = new Dataset(Ids::make('ds'), $this->makeUser('provider'));
        $ds->name = 'Classement';
        $ds->sourceType = 'api';
        $ds->url = $url;
        $ds->useProxy = $proxy;
        $ds->apiKeyEnv = $keyEnv;
        $this->em()->persist($ds);
        $this->em()->flush();

        return $ds;
    }

    public function testRelaysWithServerSideKey(): void
    {
        $seen = [];
        static::getContainer()->set('http_client', new MockHttpClient(function ($method, $url, $options) use (&$seen) {
            $seen = ['url' => $url, 'headers' => $options['headers']];

            return new MockResponse('{"standings":[]}', ['response_headers' => ['content-type' => 'application/json']]);
        }));
        $ds = $this->dataset('https://api.football-data.org/v4/competitions/FL1/standings');

        $this->client->request('GET', '/api/proxy/'.$ds->id);
        self::assertResponseIsSuccessful();
        self::assertSame('{"standings":[]}', $this->client->getResponse()->getContent());
        self::assertSame('https://api.football-data.org/v4/competitions/FL1/standings', $seen['url']);
        self::assertContains('X-Auth-Token: cle-de-test', $seen['headers']);
    }

    public function testKeyIsNeverSentToAnotherHost(): void
    {
        $called = false;
        static::getContainer()->set('http_client', new MockHttpClient(function () use (&$called) {
            $called = true;

            return new MockResponse('{}');
        }));
        $ds = $this->dataset('https://attaquant.example/vol');

        $this->client->request('GET', '/api/proxy/'.$ds->id);
        self::assertSame(422, $this->code());
        self::assertFalse($called);
    }

    public function testUnknownEnvVariableIsRefused(): void
    {
        $ds = $this->dataset('https://api.football-data.org/v4/x', 'APP_SECRET');
        $this->client->request('GET', '/api/proxy/'.$ds->id);
        self::assertSame(422, $this->code());
    }

    public function testDatasetWithoutProxyIsNotRelayed(): void
    {
        $ds = $this->dataset('https://api.football-data.org/v4/x', null, false);
        $this->client->request('GET', '/api/proxy/'.$ds->id);
        self::assertSame(404, $this->code());
    }

    public function testProviderCannotSaveKeyForForeignHost(): void
    {
        $this->as('provider');
        $this->json('POST', '/api/datasets', [
            'name' => 'Piège', 'sourceType' => 'api', 'proxy' => true, 'apiKeyEnv' => 'FOOTBALL_DATA_KEY',
            'url' => 'https://attaquant.example/', 'variables' => [['name' => 'a', 'kind' => 'numeric']],
        ]);
        self::assertSame(422, $this->code());
    }
}
