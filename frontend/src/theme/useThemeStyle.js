import api, { useApi } from '../api/index.js';
import { themeStyle } from './themeFields.js';

// Thème du site, puis thème de la page (clé de PAGE_SCOPES) par-dessus : variables CSS à poser en `style`.
export default function useThemeStyle(page) {
  const { data: themes = [] } = useApi(() => api.themes.list(), []);
  const valuesOf = (id) => themes.find((theme) => theme.id === id)?.values;
  return { ...themeStyle(valuesOf('site')), ...(page && themeStyle(valuesOf(`page:${page}`))) };
}
