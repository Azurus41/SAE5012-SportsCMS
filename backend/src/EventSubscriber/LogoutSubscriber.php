<?php

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Security\Http\Event\LogoutEvent;

// L'API répond 204 au lieu de rediriger après la déconnexion ; le back-office revient à sa page de connexion.
class LogoutSubscriber implements EventSubscriberInterface
{
    public function __construct(private readonly UrlGeneratorInterface $urls)
    {
    }

    public static function getSubscribedEvents(): array
    {
        return [LogoutEvent::class => ['onLogout', -10]];
    }

    public function onLogout(LogoutEvent $event): void
    {
        if (str_starts_with($event->getRequest()->getPathInfo(), '/admin')) {
            $event->setResponse(new RedirectResponse($this->urls->generate('admin_login')));

            return;
        }
        $event->setResponse(new Response(null, Response::HTTP_NO_CONTENT));
    }
}
