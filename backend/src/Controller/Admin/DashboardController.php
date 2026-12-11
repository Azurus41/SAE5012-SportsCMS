<?php

namespace App\Controller\Admin;

use App\Entity\Article;
use App\Entity\Comment;
use App\Entity\Dataset;
use App\Entity\Media;
use App\Entity\Rating;
use App\Entity\Report;
use App\Entity\Theme;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminDashboard;
use EasyCorp\Bundle\EasyAdminBundle\Config\Dashboard;
use EasyCorp\Bundle\EasyAdminBundle\Config\MenuItem;
use EasyCorp\Bundle\EasyAdminBundle\Config\UserMenu;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractDashboardController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\User\UserInterface;

// Back-office Symfony (EasyAdmin), réservé au rôle admin (voir access_control dans security.yaml).
#[AdminDashboard(routePath: '/admin', routeName: 'admin')]
class DashboardController extends AbstractDashboardController
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function index(): Response
    {
        $count = fn (string $class, array $criteria = []) => $this->em->getRepository($class)->count($criteria);

        return $this->render('admin/dashboard.html.twig', [
            'stats' => [
                ['label' => 'Utilisateurs', 'value' => $count(User::class), 'detail' => $count(User::class, ['banned' => true]).' banni(s)'],
                ['label' => 'Articles publiés', 'value' => $count(Article::class, ['status' => 'published']), 'detail' => $count(Article::class, ['status' => 'draft']).' brouillon(s)'],
                ['label' => 'Jeux de données', 'value' => $count(Dataset::class), 'detail' => $count(Media::class).' média(s)'],
                ['label' => 'Signalements', 'value' => $count(Report::class), 'detail' => $count(Comment::class).' commentaire(s)'],
            ],
        ]);
    }

    public function configureDashboard(): Dashboard
    {
        return Dashboard::new()
            ->setTitle('Touchline — back-office')
            ->setLocales(['fr']);
    }

    // Déconnexion par /admin/logout (la route de l'API, /api/logout, n'accepte que POST).
    public function configureUserMenu(UserInterface $user): UserMenu
    {
        return UserMenu::new()
            ->displayUserName()
            ->setName((string) $user)
            ->setMenuItems([
                MenuItem::linkToUrl('Se déconnecter', 'fa fa-right-from-bracket', $this->generateUrl('admin_logout')),
            ]);
    }

    public function configureMenuItems(): iterable
    {
        yield MenuItem::linkToDashboard('Tableau de bord', 'fa fa-gauge');
        yield MenuItem::section('Comptes');
        yield MenuItem::linkToCrud('Utilisateurs', 'fa fa-users', User::class);
        yield MenuItem::section('Contenus');
        yield MenuItem::linkToCrud('Articles', 'fa fa-newspaper', Article::class);
        yield MenuItem::linkToCrud('Jeux de données', 'fa fa-table', Dataset::class);
        yield MenuItem::linkToCrud('Médias', 'fa fa-image', Media::class);
        yield MenuItem::linkToCrud('Thèmes', 'fa fa-palette', Theme::class);
        yield MenuItem::section('Modération');
        yield MenuItem::linkToCrud('Signalements', 'fa fa-flag', Report::class);
        yield MenuItem::linkToCrud('Commentaires', 'fa fa-comments', Comment::class);
        yield MenuItem::linkToCrud('Notes', 'fa fa-star', Rating::class);
        yield MenuItem::section();
        yield MenuItem::linkToUrl('Voir le site', 'fa fa-arrow-up-right-from-square', '../');
    }
}
