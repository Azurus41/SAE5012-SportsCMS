<?php

namespace App\Tests\Api;

class SessionTest extends ApiTestCase
{
    public function testVisitorIsNull(): void
    {
        $this->client->request('GET', '/api/me');
        self::assertResponseIsSuccessful();
        self::assertSame('null', $this->client->getResponse()->getContent());
    }

    public function testRegisterCreatesSubscriberAndHidesHash(): void
    {
        $user = $this->json('POST', '/api/register', ['name' => 'Nouvel abonné', 'email' => 'nouveau@touchline.test', 'password' => 'un-mot-de-passe']);
        self::assertSame(201, $this->code());
        self::assertSame('subscriber', $user['role']);
        self::assertStringNotContainsString('password', json_encode($user));

        $this->json('POST', '/api/register', ['name' => 'Doublon', 'email' => 'NOUVEAU@touchline.test', 'password' => 'un-mot-de-passe']);
        self::assertSame(409, $this->code());
    }

    public function testRegisterRejectsShortPassword(): void
    {
        $this->json('POST', '/api/register', ['name' => 'Court', 'email' => 'court@touchline.test', 'password' => 'court']);
        self::assertSame(422, $this->code());
    }

    public function testLoginWithJson(): void
    {
        $user = $this->makeUser('author', 'mot-de-passe-auteur');
        $me = $this->json('POST', '/api/login', ['email' => strtoupper($user->getEmail()), 'password' => 'mot-de-passe-auteur']);
        self::assertSame(200, $this->code());
        self::assertSame('author', $me['role']);

        $this->json('POST', '/api/login', ['email' => $user->getEmail(), 'password' => 'mauvais']);
        self::assertSame(401, $this->code());
    }
}
