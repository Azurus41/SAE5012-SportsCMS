// Mise en forme légère d'une sélection (voir blocks/RichText.jsx) : **gras**, *italique*, [lien](url), liste « - ».
// Renvoie le nouveau texte et la partie à garder sélectionnée.
export function formatText(text, start, end, kind, url) {
  const selection = text.slice(start, end) || (kind === 'link' ? 'texte du lien' : 'texte');
  const formatted = {
    bold: () => `**${selection}**`,
    italic: () => `*${selection}*`,
    link: () => `[${selection}](${url})`,
    list: () => selection.split('\n').map((line) => `- ${line.replace(/^- /, '')}`).join('\n'),
  }[kind]();
  return { text: text.slice(0, start) + formatted + text.slice(end), start, end: start + formatted.length };
}
