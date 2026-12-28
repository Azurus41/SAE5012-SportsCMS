import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { mutate, useApi } from '../api/index.js';
import { useToast } from '../components/Toast.jsx';
import { readingTime, wordCount } from '../constants.js';
import { themeStyle } from '../theme/themeFields.js';
import useThemeStyle from '../theme/useThemeStyle.js';
import { convert, createBlock, duplicate, insertAt, isTextBlock, moveTo, withoutEmptyText } from './blocks.js';
import EditorHeader from './EditorHeader.jsx';
import FormatToolbar from './FormatToolbar.jsx';
import { formatText } from './formatText.js';
import { compressImage } from './imageUpload.js';
import LibraryPanel from './LibraryPanel.jsx';
import Preview from './Preview.jsx';
import { firstProblem, publishChecks } from './publishChecks.js';
import SettingsPanel from './SettingsPanel.jsx';
import useHistory from './useHistory.js';
import WritingSheet from './WritingSheet.jsx';

// L'éditeur : bibliothèque à gauche (plan, images, données), feuille au centre, réglages à droite.
// Ce composant garde l'article en cours (`draft`) ; les panneaux ne font qu'afficher et demander des changements.
export default function Editor({ initial, user }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { draft, set, undo, redo, canUndo, canRedo } = useHistory(initial);
  const [savedVersion, setSavedVersion] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [library, setLibrary] = useState('outline'); // onglet de gauche : outline, media, datasets
  const [settings, setSettings] = useState('article'); // onglet de droite : article, block
  const [openPanel, setOpenPanel] = useState(null); // petit écran : panneau ouvert par-dessus la feuille (library, settings)
  const textareas = useRef({});
  const { data: datasets = [] } = useApi(() => api.datasets.list(), []);
  const { data: media = [] } = useApi(() => api.media.list(), []);

  const dirty = JSON.stringify(draft) !== savedVersion;
  const selected = draft.blocks.find((b) => b.id === selectedId);
  const checks = publishChecks(draft, datasets);
  // La feuille et l'aperçu prennent le thème publié ; les outils autour gardent toujours les couleurs d'origine.
  const style = { ...useThemeStyle('article'), ...themeStyle(draft.themeOverride) };

  const showLibrary = (tab) => {
    setLibrary(tab);
    setOpenPanel('library');
  };
  const showSettings = (tab) => {
    setSettings(tab);
    setOpenPanel('settings');
  };

  /* ----- Changements de l'article ----- */
  const update = (patch, key) => set((d) => ({ ...d, ...patch }), key);
  const setBlocks = (change, key) => set((d) => ({ ...d, blocks: change(d.blocks) }), key);
  const updateBlock = (id, patch, key) => setBlocks((blocks) => blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)), key && `${id}:${key}`);
  const replaceBlock = (block) => setBlocks((blocks) => blocks.map((b) => (b.id === block.id ? block : b)));

  const selectBlock = (id) => {
    setSelectedId(id);
    setSettings('block');
  };

  // Sans position précisée, le bloc se place après celui qui est sélectionné, sinon à la fin.
  const insertBlock = (type, extra, index) => {
    const block = createBlock(type, extra, datasets.find((d) => d.id === extra?.datasetId) ?? datasets[0]);
    const selectedIndex = draft.blocks.findIndex((b) => b.id === selectedId);
    const position = index ?? (selectedIndex < 0 ? draft.blocks.length : selectedIndex + 1);
    setBlocks((blocks) => insertAt(blocks, position, block));
    selectBlock(block.id);
    if (type === 'image' && !block.mediaId) showLibrary('media');
    if (type === 'chart') setOpenPanel('settings');
    requestAnimationFrame(() => document.getElementById(`block-${block.id}`)?.querySelector('input, textarea')?.focus());
  };

  const removeBlock = (id) => {
    setBlocks((blocks) => blocks.filter((b) => b.id !== id));
    setSelectedId(null);
    setSettings('article');
  };

  const format = (kind) => {
    if (!['text', 'quote'].includes(selected?.type)) {
      toast('Placez d’abord le curseur dans un paragraphe.');
      return;
    }
    const field = textareas.current[selected.id];
    const url = kind === 'link' ? window.prompt('Adresse du lien (https://…)', 'https://') : undefined;
    if (kind === 'link' && !url) return;
    const text = selected.text || '';
    const result = formatText(text, field?.selectionStart ?? text.length, field?.selectionEnd ?? text.length, kind, url);
    updateBlock(selected.id, { text: result.text });
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(result.start, result.end);
    });
  };

  /* ----- Images et données ----- */
  const uploadImage = async (file) => {
    try {
      return await mutate(api.media.add({ ...(await compressImage(file)), alt: '' }));
    } catch (e) {
      toast(e.message, 'error');
      return null;
    }
  };
  const pickMedia = (item) => {
    if (selected?.type === 'image') updateBlock(selected.id, { mediaId: item.id, alt: selected.alt || item.alt });
    else insertBlock('image', { mediaId: item.id, alt: item.alt });
    setOpenPanel(null);
  };
  const pickDataset = (dataset) => {
    if (selected?.type === 'chart') {
      const { id, title, width, chartType } = selected;
      replaceBlock(createBlock('chart', { id, title, width, chartType }, dataset));
    } else insertBlock('chart', { datasetId: dataset.id });
    showSettings('block');
  };

  /* ----- Enregistrer et publier ----- */
  const save = async (status = draft.status) => {
    if (saving) return;
    const problem = status === 'published' ? firstProblem(checks) : !draft.title.trim() && 'Ajoutez un titre avant d’enregistrer.';
    if (problem) {
      toast(problem, 'error');
      showSettings('article');
      return;
    }
    setSaving(true);
    try {
      const blocks = status === 'published' ? withoutEmptyText(draft.blocks) : draft.blocks;
      const saved = await mutate(api.articles.save({ ...draft, blocks, status }));
      set(saved);
      setSavedVersion(JSON.stringify(saved));
      toast(status === 'published' ? 'Article publié.' : 'Brouillon enregistré.', 'success');
      if (status === 'published' && draft.status !== 'published') navigate(`/articles/${saved.slug}`);
      else if (!draft.id) navigate(`/editeur/${saved.id}`, { replace: true });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Supprimer cet article ?')) return;
    try {
      await mutate(api.articles.remove(draft.id));
      navigate('/studio/articles');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  useLeaveWarning(dirty);
  useShortcuts({ save, undo, redo, closePanel: () => setOpenPanel(null) });

  return (
    <div className="editor">
      <EditorHeader draft={draft} user={user} dirty={dirty} saving={saving} preview={preview} onPreview={() => setPreview(!preview)} onSave={save} onRemove={remove} />
      {preview ? (
        <Preview style={style} draft={draft} datasets={datasets} media={media} />
      ) : (
        <div className="editor-workspace">
          <LibraryPanel
            tab={library}
            onTab={setLibrary}
            isOpen={openPanel === 'library'}
            blocks={draft.blocks}
            media={media}
            datasets={datasets}
            selected={selected}
            onSelectBlock={(id) => {
              selectBlock(id);
              setOpenPanel(null);
              document.getElementById(`block-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            onMoveBlock={(id, index) => setBlocks((blocks) => moveTo(blocks, id, index))}
            onUpload={uploadImage}
            onPickMedia={pickMedia}
            onPickDataset={pickDataset}
          />
          <main className="editor-sheet" id="contenu">
            <FormatToolbar
              selected={selected}
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={undo}
              onRedo={redo}
              onFormat={format}
              onConvert={(kind) => isTextBlock(selected) && replaceBlock(convert(selected, kind))}
              onInsert={insertBlock}
              openPanel={openPanel}
              onPanel={(panel) => setOpenPanel(openPanel === panel ? null : panel)}
            />
            <WritingSheet
              style={style}
              draft={draft}
              datasets={datasets}
              media={media}
              selectedId={selectedId}
              textareas={textareas}
              onUpdate={update}
              onSelect={selectBlock}
              onUpdateBlock={updateBlock}
              onInsert={insertBlock}
              onMove={(id, index) => setBlocks((blocks) => moveTo(blocks, id, index))}
              onDuplicate={(id) => setBlocks((blocks) => duplicate(blocks, id))}
              onRemove={removeBlock}
              onOpenMedia={() => showLibrary('media')}
              onOpenSettings={() => showSettings('block')}
              onUpload={uploadImage}
            />
            <p className="editor-count">
              {wordCount(draft.blocks).toLocaleString('fr-FR')} mots, {readingTime(draft.blocks)} min de lecture
            </p>
          </main>
          <SettingsPanel
            tab={settings}
            onTab={setSettings}
            isOpen={openPanel === 'settings'}
            draft={draft}
            checks={checks}
            block={selected}
            datasets={datasets}
            media={media}
            onUpdate={update}
            onReplaceBlock={replaceBlock}
            onOpenMedia={() => showLibrary('media')}
          />
          {openPanel && <button type="button" className="panel-veil" aria-label="Fermer le panneau" onClick={() => setOpenPanel(null)} />}
        </div>
      )}
    </div>
  );
}

// Prévient avant de fermer l'onglet avec des modifications non enregistrées.
function useLeaveWarning(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
}

// Ctrl ou ⌘ + S enregistre ; + Z annule, + Y (ou Maj + Z) rétablit hors d'un champ de texte ; Échap ferme un panneau.
function useShortcuts({ save, undo, redo, closePanel }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') closePanel();
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      const isTyping = ['TEXTAREA', 'INPUT'].includes(e.target.tagName);
      let action;
      if (key === 's') action = save;
      else if (key === 'z' && !isTyping) action = e.shiftKey ? redo : undo;
      else if (key === 'y' && !isTyping) action = redo;
      if (!action) return;
      e.preventDefault();
      action();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
}
