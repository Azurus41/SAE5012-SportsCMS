<?php

namespace App\Service;

use App\Entity\Dataset;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

// Relais vers les API open data qui exigent une clé (docs/api.md, « Proxy des API à clé »).
// La clé reste sur le serveur : le navigateur n'appelle que /api/proxy/{id}.
//
// Sécurité : un fournisseur de données choisit l'URL et le NOM de la variable d'environnement.
// Sans garde-fou, il pourrait faire envoyer APP_SECRET ou la clé football-data.org vers son propre serveur.
// Chaque clé est donc liée ici à UN hôte et UN en-tête : la clé n'est jamais envoyée ailleurs.
class OpenDataProxy
{
    // Nom de la variable d'environnement => hôte autorisé et en-tête attendu par le service.
    public const PROVIDERS = [
        'FOOTBALL_DATA_KEY' => ['host' => 'api.football-data.org', 'header' => 'X-Auth-Token'],
        'API_SPORTS_KEY' => ['host' => 'v3.football.api-sports.io', 'header' => 'x-apisports-key'],
        'THESPORTSDB_KEY' => ['host' => 'www.thesportsdb.com', 'header' => 'X-API-KEY'],
    ];

    // Paliers gratuits : 10 requêtes/minute chez football-data.org, d'où un cache de quelques minutes.
    public const TTL = 300;
    public const MAX_BYTES = 5_000_000;

    public function __construct(
        private readonly HttpClientInterface $http,
        private readonly CacheInterface $cache,
        private readonly ?\Closure $env = null,
    ) {
    }

    /** @return array{body: string, contentType: string} */
    public function fetch(Dataset $ds): array
    {
        if ('api' !== $ds->sourceType || !$ds->useProxy) {
            throw new HttpException(404, 'Ce jeu de données ne passe pas par le proxy.');
        }
        $provider = self::PROVIDERS[$ds->apiKeyEnv ?? ''] ?? null;
        if (null === $provider) {
            throw new HttpException(422, 'Clé d’API inconnue : utilisez '.implode(', ', array_keys(self::PROVIDERS)).'.');
        }
        $url = $ds->url;
        $parts = parse_url($url);
        if (false === $parts || 'https' !== ($parts['scheme'] ?? null) || mb_strtolower($parts['host'] ?? '') !== $provider['host']
            || isset($parts['user']) || isset($parts['port'])) {
            throw new HttpException(422, 'Cette clé ne peut être envoyée qu’à https://'.$provider['host'].'.');
        }
        $key = $this->readEnv($ds->apiKeyEnv);
        if ('' === $key) {
            throw new HttpException(503, 'La clé '.$ds->apiKeyEnv.' n’est pas configurée sur le serveur.');
        }

        return $this->cache->get('proxy_'.hash('sha256', $ds->apiKeyEnv.'|'.$url), function (ItemInterface $item) use ($url, $provider, $key) {
            $item->expiresAfter(self::TTL);
            try {
                $res = $this->http->request('GET', $url, [
                    'headers' => [$provider['header'] => $key, 'Accept' => 'application/json'],
                    'max_redirects' => 0,
                    'timeout' => 10,
                ]);
                $status = $res->getStatusCode();
                $body = $res->getContent(false);
            } catch (ExceptionInterface) {
                throw new HttpException(502, 'Le service open data ne répond pas.');
            }
            if ($status >= 400 || $status < 200 || $status >= 300) {
                throw new HttpException(502, 'Le service open data a répondu '.$status.'.');
            }
            if (\strlen($body) > self::MAX_BYTES) {
                throw new HttpException(502, 'Réponse du service trop volumineuse.');
            }

            return ['body' => $body, 'contentType' => $res->getHeaders(false)['content-type'][0] ?? 'application/json'];
        });
    }

    private function readEnv(string $name): string
    {
        if (null !== $this->env) {
            return (string) ($this->env)($name);
        }

        return (string) ($_SERVER[$name] ?? $_ENV[$name] ?? getenv($name) ?: '');
    }
}
