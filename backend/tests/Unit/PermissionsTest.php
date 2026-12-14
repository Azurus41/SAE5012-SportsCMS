<?php

namespace App\Tests\Unit;

use App\Entity\Article;
use App\Entity\User;
use App\Security\Permissions;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

// Tableau des droits du sujet (même règles que frontend/src/auth/permissions.js).
class PermissionsTest extends TestCase
{
    private Permissions $can;

    protected function setUp(): void
    {
        $this->can = new Permissions();
    }

    private function user(string $role, string $id = 'u1', bool $banned = false): User
    {
        $u = new User($id, $id.'@t.test', $id, $role);
        $u->setBanned($banned);

        return $u;
    }

    private function article(User $author, string $status = 'published'): Article
    {
        $a = (new \ReflectionClass(Article::class))->newInstanceWithoutConstructor();
        $a->id = 'a1';
        $a->author = $author;
        $a->status = $status;

        return $a;
    }

    public static function createArticleRoles(): array
    {
        return [
            'abonné' => ['subscriber', false], 'auteur' => ['author', true], 'éditeur' => ['editor', true],
            'designer' => ['designer', false], 'fournisseur' => ['provider', false], 'admin' => ['admin', true],
        ];
    }

    #[DataProvider('createArticleRoles')]
    public function testCreateArticle(string $role, bool $expected): void
    {
        self::assertSame($expected, $this->can->createArticle($this->user($role)));
    }

    public function testVisitorCanOnlyRead(): void
    {
        self::assertFalse($this->can->rate(null));
        self::assertFalse($this->can->comment(null));
        self::assertFalse($this->can->createArticle(null));
        self::assertTrue($this->can->readArticle(null, $this->article($this->user('author'))));
    }

    public function testAuthorEditsOnlyOwnArticles(): void
    {
        $author = $this->user('author', 'a');
        self::assertTrue($this->can->editArticle($author, $this->article($author)));
        self::assertFalse($this->can->editArticle($author, $this->article($this->user('author', 'b'))));
    }

    public function testEditorEditsEveryArticle(): void
    {
        self::assertTrue($this->can->editArticle($this->user('editor', 'e'), $this->article($this->user('author', 'b'))));
    }

    public function testBannedUserCannotActButAdminSeesEverything(): void
    {
        $banned = $this->user('author', 'x', true);
        self::assertFalse($this->can->rate($banned));
        self::assertFalse($this->can->createArticle($banned));
        self::assertFalse($this->can->readArticle(null, $this->article($banned)));
        self::assertTrue($this->can->readArticle($this->user('admin'), $this->article($banned, 'deleted')));
    }

    public function testDraftsVisibleToOwnerAndEditorsOnly(): void
    {
        $author = $this->user('author', 'a');
        $draft = $this->article($author, 'draft');
        self::assertTrue($this->can->readArticle($author, $draft));
        self::assertTrue($this->can->readArticle($this->user('editor', 'e'), $draft));
        self::assertFalse($this->can->readArticle($this->user('subscriber', 's'), $draft));
    }

    public function testThemesAndDatasets(): void
    {
        self::assertTrue($this->can->editTheme($this->user('designer')));
        self::assertFalse($this->can->editTheme($this->user('editor')));
        self::assertTrue($this->can->manageDatasets($this->user('provider')));
        self::assertFalse($this->can->manageDatasets($this->user('author')));
    }
}
