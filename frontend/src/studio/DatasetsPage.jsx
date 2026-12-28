import { useState } from 'react';
import api, { mutate, useApi } from '../api/index.js';
import Icon from '../components/Icon.jsx';
import { useAction } from '../components/Toast.jsx';
import { KIND_LABELS } from '../data/chartRules.js';
import DatasetForm from './DatasetForm.jsx';
import PageHead from './PageHead.jsx';

// Jeux de données du CMS. Seuls le lien et le type des variables sont enregistrés :
// le contenu est chargé au moment d'afficher les graphiques.
export default function DatasetsPage() {
  const run = useAction();
  const { data: datasets = [] } = useApi(() => api.datasets.list(), []);
  const { data: users = [] } = useApi(() => api.users.list(), []);
  const [editing, setEditing] = useState(null); // {} : nouveau jeu ; jeu existant : modification

  const remove = (dataset) => {
    if (window.confirm(`Supprimer « ${dataset.name} » ?`)) run(mutate(api.datasets.remove(dataset.id)), 'Jeu de données supprimé.');
  };

  return (
    <>
      <PageHead title="Jeux de données" text="Déposez une source, vérifiez ses variables : les auteurs peuvent en faire des graphiques.">
        {!editing && (
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            Ajouter un jeu de données
          </button>
        )}
      </PageHead>
      {editing && <DatasetForm key={editing.id ?? 'new'} initial={editing} onDone={() => setEditing(null)} />}
      <ul className="dataset-list">
        {datasets.map((dataset) => (
          <li key={dataset.id}>
            <div className="dataset-info">
              <h2>
                {dataset.name} <span className="category">{(dataset.sourceType || 'csv').toUpperCase()}</span>
              </h2>
              <p>{dataset.description}</p>
              <p className="muted small">
                {dataset.rows ? `${dataset.rows} lignes, ` : ''}déposé par {users.find((u) => u.id === dataset.providerId)?.name || 'un compte supprimé'}
              </p>
            </div>
            <ul className="variables" aria-label="Variables">
              {dataset.variables.map((variable) => (
                <li key={variable.name} className={`var-chip is-${variable.kind}`} title={KIND_LABELS[variable.kind]}>
                  <b aria-hidden="true">{variable.kind === 'numeric' ? '#' : 'Aa'}</b> {variable.name}
                </li>
              ))}
            </ul>
            <div className="row-actions">
              <button
                type="button"
                className="icon-button"
                title="Modifier"
                onClick={() => {
                  setEditing(dataset);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <Icon name="pencil" label={`Modifier « ${dataset.name} »`} />
              </button>
              <button type="button" className="icon-button danger" title="Supprimer" onClick={() => remove(dataset)}>
                <Icon name="trash" label={`Supprimer « ${dataset.name} »`} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
