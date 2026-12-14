<?php

namespace App\Controller;

use App\Entity\Dataset;
use App\Service\OpenDataProxy;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// GET /api/proxy/{datasetId} : relais vers une API open data à clé (seules les URL enregistrées en base).
class ProxyController extends ApiController
{
    #[Route('/api/proxy/{id}', methods: ['GET'])]
    public function relay(string $id, OpenDataProxy $proxy): Response
    {
        $ds = $this->em->find(Dataset::class, $id) ?? $this->notFound('Jeu de données introuvable.');
        $out = $proxy->fetch($ds);
        $type = str_contains($out['contentType'], 'csv') ? 'text/csv; charset=utf-8' : 'application/json';

        return new Response($out['body'], 200, [
            'Content-Type' => $type,
            'Cache-Control' => 'public, max-age='.OpenDataProxy::TTL,
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
