import { slugify } from '../api/mockApi.js';
import Icon from '../components/Icon.jsx';
import { ARTICLE_TYPES, SPORTS, TOPICS } from '../constants.js';
import ThemeForm from '../theme/ThemeForm.jsx';
import { ARTICLE_APPEARANCE_FIELDS } from '../theme/themeFields.js';

export default function ArticleSettings({ draft, checks, onUpdate }) {
  const isReady = checks.every((check) => check.done || !check.required);
  return (
    <>
      <section className="settings-section">
        <h2>{isReady ? 'Prêt à publier' : 'Avant de publier'}</h2>
        <ul className="checklist">
          {checks.map(({ label, done, required }) => (
            <li key={label} className={done ? 'is-done' : ''}>
              <i aria-hidden="true">{done && <Icon name="check" size={13} />}</i>
              <span>
                {label}
                {!required && <span className="muted"> (conseillé)</span>}
                <span className="sr-only">{done ? ' : fait' : ' : à faire'}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="settings-section">
        <h2>Classement</h2>
        <Choice label="Sport" value={draft.sport} options={SPORTS} onChange={(sport) => onUpdate({ sport })} />
        <Choice label="Sujet" value={draft.topic} options={TOPICS} onChange={(topic) => onUpdate({ topic })} />
        <Choice label="Type d’article" value={draft.type} options={ARTICLE_TYPES} onChange={(type) => onUpdate({ type })} />
        <label className="field">
          <span>Adresse de l’article</span>
          <input value={draft.slug || ''} placeholder={slugify(draft.title) || 'créée à partir du titre'} onChange={(e) => onUpdate({ slug: slugify(e.target.value) }, 'slug')} />
        </label>
      </section>

      <details className="settings-section">
        <summary>
          <h2>Apparence</h2>
          <Icon name="chevron-down" />
        </summary>
        <p className="muted small">Pour cet article seulement, par-dessus le thème du site.</p>
        <ThemeForm
          fields={ARTICLE_APPEARANCE_FIELDS}
          values={draft.themeOverride || {}}
          onChange={(values) => onUpdate({ themeOverride: Object.keys(values).length ? values : null }, 'theme')}
        />
      </details>
    </>
  );
}

function Choice({ label, value, options, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
