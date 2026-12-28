import { useState } from 'react';
import api, { mutate, useApi } from '../api/index.js';
import { ROLES } from '../api/seed.js';
import { useSession } from '../auth/SessionContext.jsx';
import { useAction } from '../components/Toast.jsx';
import { initials } from '../constants.js';
import PageHead from './PageHead.jsx';

// Comptes du site (administrateur) : attribuer un rôle, bannir ou réintégrer.
export default function AccountsPage() {
  const { user: me } = useSession();
  const run = useAction();
  const [query, setQuery] = useState('');
  const { data: users = [] } = useApi(() => api.users.list(), []);
  const { data: articles = [] } = useApi(() => api.articles.list(), []);
  const rows = users.filter((u) => `${u.name} ${ROLES[u.role]}`.toLowerCase().includes(query.trim().toLowerCase()));

  const toggleBan = (account) => {
    if (!account.banned && !window.confirm(`Bannir ${account.name} ? Ses articles seront masqués du public.`)) return;
    run(mutate(api.users.setBanned(account.id, !account.banned)), account.banned ? 'Compte réintégré.' : 'Compte banni.');
  };

  return (
    <>
      <PageHead title="Comptes" text="Un nouveau compte est abonné ; c’est ici qu’il rejoint la rédaction.">
        <label className="field studio-search">
          <span className="sr-only">Chercher un compte</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Chercher un nom ou un rôle" />
        </label>
      </PageHead>
      <table className="studio-table">
        <thead>
          <tr>
            <th scope="col">Nom</th>
            <th scope="col">Rôle</th>
            <th scope="col">Articles</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((account) => (
            <tr key={account.id}>
              <td>
                <div className="cell-account">
                  <span className="avatar small" aria-hidden="true">
                    {initials(account.name)}
                  </span>
                  <strong>{account.name}</strong>
                  {account.banned && <span className="status-pill is-danger">Banni</span>}
                </div>
              </td>
              <td>
                {account.id === me.id ? (
                  <span>{ROLES[account.role]} (vous)</span>
                ) : (
                  <select
                    className="select"
                    aria-label={`Rôle de ${account.name}`}
                    value={account.role}
                    onChange={(e) => run(mutate(api.users.setRole(account.id, e.target.value)), `${account.name} : ${ROLES[e.target.value]}.`)}
                  >
                    {Object.entries(ROLES)
                      .filter(([key]) => key !== 'visitor')
                      .map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                  </select>
                )}
              </td>
              <td className="cell-data">{articles.filter((a) => a.authorId === account.id && a.status !== 'deleted').length}</td>
              <td>
                <div className="row-actions">
                  {account.role !== 'admin' && (
                    <button type="button" className={`btn btn-sm ${account.banned ? 'btn-secondary' : 'btn-danger'}`} onClick={() => toggleBan(account)}>
                      {account.banned ? 'Réintégrer' : 'Bannir'}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
