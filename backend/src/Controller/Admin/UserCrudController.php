<?php

namespace App\Controller\Admin;

use App\Entity\User;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\EmailField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\BooleanFilter;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;

// Comptes : rôle et bannissement. Les comptes se créent depuis le site (inscription) ; aucun mot de passe ici.
class UserCrudController extends AbstractCrudController
{
    public const ROLE_LABELS = [
        'Abonné' => 'subscriber',
        'Auteur' => 'author',
        'Éditeur' => 'editor',
        'Designer' => 'designer',
        'Fournisseur de données' => 'provider',
        'Administrateur' => 'admin',
    ];

    public static function getEntityFqcn(): string
    {
        return User::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Utilisateur')
            ->setEntityLabelInPlural('Utilisateurs')
            ->setSearchFields(['name', 'email'])
            ->setDefaultSort(['createdAt' => 'DESC']);
    }

    public function configureActions(Actions $actions): Actions
    {
        return $actions
            ->disable(Action::NEW, Action::DELETE)
            ->add(Crud::PAGE_INDEX, Action::DETAIL);
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(ChoiceFilter::new('role', 'Rôle')->setChoices(self::ROLE_LABELS))
            ->add(BooleanFilter::new('banned', 'Banni'));
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('name', 'Nom');
        yield EmailField::new('email', 'E-mail')->setDisabled();
        yield ChoiceField::new('role', 'Rôle')->setChoices(self::ROLE_LABELS)->renderAsBadges();
        yield BooleanField::new('banned', 'Banni')->renderAsSwitch(false);
        yield DateTimeField::new('createdAt', 'Inscrit le')->hideOnForm();
    }

    // Un administrateur ne peut ni se rétrograder ni se bannir (même règle que PATCH /api/users/{id}).
    public function updateEntity(\Doctrine\ORM\EntityManagerInterface $em, $user): void
    {
        $me = $this->getUser();
        if ($me instanceof User && $me->getId() === $user->getId()) {
            $user->setRole('admin');
            $user->setBanned(false);
        }
        parent::updateEntity($em, $user);
    }
}
