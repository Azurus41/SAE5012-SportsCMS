<?php

namespace App\Controller;

use App\Entity\User;
use App\Repository\UserRepository;
use App\Service\Input;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Routing\Attribute\Route;

// Mot de passe oublié : un lien à usage unique, valable une heure, est envoyé par e-mail.
#[Route('/api/password')]
class PasswordController extends ApiController
{
    public const VALIDITY = '+1 hour';

    public function __construct(
        private readonly string $frontUrl,
        private readonly string $mailerFrom,
    ) {
    }

    // Réponse identique que le compte existe ou non : on ne révèle pas quelles adresses sont inscrites.
    #[Route('/forgot', methods: ['POST'])]
    public function forgot(Request $request, UserRepository $users, MailerInterface $mailer, RateLimiterFactory $passwordResetLimiter): Response
    {
        $email = mb_strtolower(trim((string) Input::string($this->body($request), 'email', 180, 'E-mail', true)));
        if (!$passwordResetLimiter->create(($request->getClientIp() ?? 'inconnu').'|'.$email)->consume()->isAccepted()) {
            throw new HttpException(429, 'Trop de demandes. Réessayez dans une heure.');
        }
        $user = filter_var($email, \FILTER_VALIDATE_EMAIL) ? $users->findOneByEmail($email) : null;
        if ($user instanceof User && !$user->isBanned()) {
            $token = bin2hex(random_bytes(32));
            $user->startPasswordReset(hash('sha256', $token), new \DateTimeImmutable(self::VALIDITY));
            $this->em->flush();
            $link = rtrim($this->frontUrl, '/').'/reinitialiser-mot-de-passe?token='.$token;
            $mailer->send((new Email())
                ->from($this->mailerFrom)
                ->to($user->getEmail())
                ->subject('Touchline : réinitialiser votre mot de passe')
                ->text("Bonjour {$user->getName()},\n\nPour choisir un nouveau mot de passe, ouvrez ce lien (valable une heure, une seule fois) :\n{$link}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe ne change pas.\n\nL'équipe Touchline"));
        }

        return new Response(null, 204);
    }

    #[Route('/reset', methods: ['POST'])]
    public function reset(Request $request, UserRepository $users, UserPasswordHasherInterface $hasher): JsonResponse
    {
        $in = $this->body($request);
        $token = (string) ($in['token'] ?? '');
        $password = (string) ($in['password'] ?? '');
        if (!preg_match('/^[a-f0-9]{64}$/', $token)) {
            throw new HttpException(400, 'Lien de réinitialisation invalide.');
        }
        if (mb_strlen($password) < 10 || \strlen($password) > 4096) {
            Input::fail('Le mot de passe doit contenir au moins 10 caractères.');
        }
        $hash = hash('sha256', $token);
        $user = $users->findOneBy(['resetTokenHash' => $hash]);
        if (!$user instanceof User || !$user->hasValidResetToken($hash, new \DateTimeImmutable())) {
            throw new HttpException(400, 'Ce lien a expiré ou a déjà servi. Refaites une demande.');
        }
        $user->setPassword($hasher->hashPassword($user, $password));
        $user->clearLegacySalt();
        $user->clearPasswordReset();
        $this->em->flush();

        return $this->ok(['ok' => true]);
    }
}
