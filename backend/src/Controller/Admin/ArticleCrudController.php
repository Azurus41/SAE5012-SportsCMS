<?php

namespace App\Controller\Admin;

use App\Entity\Article;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\AssociationField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;
use EasyCorp\Bundle\EasyAdminBundle\Filter\EntityFilter;

// Articles : métadonnées et statut. Le contenu (blocs, graphiques) se modifie dans l'éditeur du site.
// Pas de suppression définitive : le statut « Supprimé » est la suppression logique de l'API.
class ArticleCrudController extends AbstractCrudController
{
    private const STATUSES = ['Brouillon' => 'draft', 'Publié' => 'published', 'Supprimé' => 'deleted'];
    private const TYPES = ['Classique' => 'classic', 'Dashboard' => 'dashboard'];

    public static function getEntityFqcn(): string
    {
        return Article::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Article')
            ->setEntityLabelInPlural('Articles')
            ->setSearchFields(['title', 'summary', 'slug'])
            ->setDefaultSort(['updatedAt' => 'DESC']);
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
            ->add(ChoiceFilter::new('status', 'Statut')->setChoices(self::STATUSES))
            ->add(ChoiceFilter::new('type', 'Type')->setChoices(self::TYPES))
            ->add(EntityFilter::new('author', 'Auteur'))
            ->add(EntityFilter::new('sport', 'Sport'));
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('title', 'Titre');
        yield TextField::new('slug', 'Slug')->hideOnIndex();
        yield TextareaField::new('summary', 'Résumé')->hideOnIndex();
        yield ChoiceField::new('type', 'Type')->setChoices(self::TYPES)->setDisabled();
        yield ChoiceField::new('status', 'Statut')->setChoices(self::STATUSES)->renderAsBadges([
            'published' => 'success', 'draft' => 'secondary', 'deleted' => 'danger',
        ]);
        yield AssociationField::new('author', 'Auteur')->setDisabled();
        yield AssociationField::new('sport', 'Sport');
        yield AssociationField::new('topic', 'Sujet');
        yield IntegerField::new('blockCount', 'Blocs')->onlyOnIndex()->setSortable(false)
            ->formatValue(fn ($v, Article $a) => $a->blocks->count());
        yield IntegerField::new('reportCount', 'Signalements')->onlyOnIndex()->setSortable(false)
            ->formatValue(fn ($v, Article $a) => $a->reports->count());
        yield DateTimeField::new('publishedAt', 'Publié le')->hideOnForm();
        yield DateTimeField::new('updatedAt', 'Modifié le')->hideOnForm();
    }

    public function updateEntity(\Doctrine\ORM\EntityManagerInterface $em, $article): void
    {
        $before = $em->getUnitOfWork()->getOriginalEntityData($article)['status'] ?? $article->status;
        if ('deleted' === $article->status && 'deleted' !== $before) {
            $article->previousStatus = $before; // pour POST /api/articles/{id}/restore
        }
        $article->updatedAt = new \DateTimeImmutable();
        if ('published' === $article->status) {
            $article->publishedAt ??= $article->updatedAt;
        }
        parent::updateEntity($em, $article);
    }
}
