import { useEffect, useState } from 'react';
import api, { mutate, useApi } from '../api/index.js';
import { useAction } from '../components/Toast.jsx';
import { BrandMark } from '../components/SiteChrome.jsx';
import SportCover from '../components/SportCover.jsx';
import ThemeForm from '../theme/ThemeForm.jsx';
import { PAGE_SCOPES, themeStyle } from '../theme/themeFields.js';
import PageHead from './PageHead.jsx';

// Espace designer : surcouche de style pour tout le site, une page ou un article, enregistrée en base.
export default function ThemePage() {
  const run = useAction();
  const { data: themes = [] } = useApi(() => api.themes.list(), []);
  const { data: articles = [] } = useApi(() => api.articles.list(), []);
  const [scope, setScope] = useState('site');
  const [target, setTarget] = useState('home');
  const [values, setValues] = useState({});

  const id = scope === 'site' ? 'site' : `${scope}:${target}`;
  const stored = themes.find((t) => t.id === id);
  const siteValues = themes.find((t) => t.id === 'site')?.values; // une page ou un article part du thème du site
  useEffect(() => {
    setValues(stored?.values || {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, stored?.values && JSON.stringify(stored.values)]);

  const changeScope = (s) => {
    setScope(s);
    if (s === 'page') setTarget('home');
    if (s === 'article') setTarget(articles.find((a) => a.status !== 'deleted')?.id || '');
  };

  return (
    <>
      <PageHead title="Thème" text="Couleurs, polices et tailles, par-dessus la mise en page du site. L’aperçu suit vos réglages." />
      <div className="theme-layout">
        <div className="panel theme-settings">
          <div className="field-row">
            <label className="field">
              <span>Portée</span>
              <select value={scope} onChange={(e) => changeScope(e.target.value)}>
                <option value="site">Tout le site</option>
                <option value="page">Une page</option>
                <option value="article">Un article</option>
              </select>
            </label>
            {scope === 'page' && (
              <label className="field">
                <span>Page</span>
                <select value={target} onChange={(e) => setTarget(e.target.value)}>
                  {Object.entries(PAGE_SCOPES).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {scope === 'article' && (
              <label className="field">
                <span>Article</span>
                <select value={target} onChange={(e) => setTarget(e.target.value)}>
                  {articles
                    .filter((a) => a.status !== 'deleted')
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title}
                      </option>
                    ))}
                </select>
              </label>
            )}
          </div>
          <ThemeForm values={values} onChange={setValues} />
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => run(mutate(api.themes.save({ scope, target, values })), 'Thème enregistré et appliqué.')}
            >
              Enregistrer le thème
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setValues({})}>
              Tout réinitialiser
            </button>
          </div>
        </div>
        <ThemePreview values={scope === 'site' ? values : { ...siteValues, ...values }} />
      </div>
    </>
  );
}

// Mini-page aux couleurs choisies.
function ThemePreview({ values }) {
  return (
    <div className="theme-preview themed" style={themeStyle(values)} aria-label="Aperçu du thème" role="img">
      <div className="preview-header">
        <BrandMark />
        <span className="wordmark">Touchline</span>
      </div>
      <div className="preview-body">
        <p className="preview-title">Le pressing haut change le jeu</p>
        <SportCover sport="football" seed="aperçu" />
        <p className="preview-heading">Le déplacement vers l’avant</p>
        <p className="preview-text">Pendant des années, la possession a été synonyme de contrôle.</p>
        <div className="preview-block">
          <i style={{ width: '62%' }} />
          <i style={{ width: '86%' }} />
          <i style={{ width: '74%' }} />
        </div>
        <span className="btn btn-primary">Voir tous les articles</span>
      </div>
    </div>
  );
}
