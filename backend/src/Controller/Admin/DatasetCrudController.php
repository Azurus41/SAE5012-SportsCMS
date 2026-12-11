<?php

namespace App\Controller\Admin;

use App\Entity\Dataset;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\AssociationField;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Field\UrlField;

// Jeux de données : seul le lien et le type des variables sont stockés (le contenu est lu par le navigateur).
// Le dépôt et le typage des variables se font dans l'espace fournisseur du site.
class DatasetCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Dataset::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Jeu de données')
            ->setEntityLabelInPlural('Jeux de données')
            ->setSearchFields(['name', 'description', 'url']);
    }

    public function configureActions(Actions $actions): Actions
    {
        return $actions
            ->disable(Action::NEW, Action::DELETE)
            ->add(Crud::PAGE_INDEX, Action::DETAIL);
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('name', 'Nom');
        yield TextareaField::new('description', 'Description')->hideOnIndex();
        yield ChoiceField::new('sourceType', 'Source')->setChoices(['CSV' => 'csv', 'JSON' => 'json', 'API' => 'api'])->setDisabled();
        yield UrlField::new('url', 'Lien des données')->setDisabled();
        yield IntegerField::new('rowCount', 'Lignes')->hideOnForm();
        yield TextField::new('variableList', 'Variables')->onlyOnDetail()
            ->formatValue(fn ($v, Dataset $d) => implode(', ', array_map(
                fn ($var) => $var->name.' ('.('numeric' === $var->kind ? 'numérique' : 'catégorielle').')',
                $d->variables->toArray(),
            )));
        yield BooleanField::new('useProxy', 'Via le proxy')->renderAsSwitch(false)->hideOnForm();
        yield AssociationField::new('provider', 'Fournisseur')->setDisabled();
        yield DateTimeField::new('createdAt', 'Créé le')->hideOnForm();
    }
}
