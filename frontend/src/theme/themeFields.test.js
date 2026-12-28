import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEME_FIELDS, themeStyle } from './themeFields.js';

const tokens = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');
const tokenValue = (name) => tokens.match(new RegExp(`^\\s*${name}: (.+?);`, 'm'))?.[1];

describe('paramètres de thème', () => {
  // Sinon le bouton « Défaut » du studio ne redonnerait pas l'apparence d'origine.
  it.each(THEME_FIELDS.map((field) => [field.cssVar, field]))('%s a la même valeur par défaut que tokens.css', (cssVar, field) => {
    const expected = field.type === 'select' ? field.options[field.default][1] : `${field.default}${field.unit ?? ''}`;
    expect(tokenValue(cssVar)).toBe(expected);
  });
  it('ignore les valeurs vides ou inconnues', () => {
    expect(themeStyle({ accent: '', font: 'inexistante', inconnu: 1 })).toEqual({});
  });
});
