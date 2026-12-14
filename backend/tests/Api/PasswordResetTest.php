<?php

namespace App\Tests\Api;

use Symfony\Component\Mime\Email;

class PasswordResetTest extends ApiTestCase
{
    public function testFullResetFlow(): void
    {
        $user = $this->makeUser('subscriber', 'ancien-mot-de-passe');

        $this->json('POST', '/api/password/forgot', ['email' => $user->getEmail()]);
        self::assertSame(204, $this->code());
        self::assertEmailCount(1);
        $mail = self::getMailerMessage();
        self::assertInstanceOf(Email::class, $mail);
        self::assertMatchesRegularExpression('/token=([a-f0-9]{64})/', $mail->getTextBody());
        preg_match('/token=([a-f0-9]{64})/', $mail->getTextBody(), $m);

        $this->json('POST', '/api/password/reset', ['token' => $m[1], 'password' => 'nouveau-mot-de-passe']);
        self::assertSame(200, $this->code());

        // Le lien ne sert qu'une fois.
        $this->json('POST', '/api/password/reset', ['token' => $m[1], 'password' => 'encore-un-autre']);
        self::assertSame(400, $this->code());

        $this->json('POST', '/api/login', ['email' => $user->getEmail(), 'password' => 'nouveau-mot-de-passe']);
        self::assertSame(200, $this->code());
    }

    public function testUnknownEmailGivesSameAnswerAndNoMail(): void
    {
        $this->json('POST', '/api/password/forgot', ['email' => 'personne@touchline.test']);
        self::assertSame(204, $this->code());
        self::assertEmailCount(0);
    }

    public function testExpiredTokenIsRefused(): void
    {
        $user = $this->makeUser();
        $token = str_repeat('a', 64);
        $user->startPasswordReset(hash('sha256', $token), new \DateTimeImmutable('-1 minute'));
        $this->em()->flush();

        $this->json('POST', '/api/password/reset', ['token' => $token, 'password' => 'nouveau-mot-de-passe']);
        self::assertSame(400, $this->code());
    }
}
