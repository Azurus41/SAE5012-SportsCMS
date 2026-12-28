import api from '../api/index.js';

// Démonstration sans serveur : les données vivent dans ce navigateur, on peut les remettre à zéro.
export default function ResetDemo() {
  const reset = async () => {
    if (!window.confirm('Remettre toutes les données de démonstration à zéro ?')) return;
    await api.reset();
    window.location.reload();
  };
  return (
    <p className="muted small reset-demo">
      Mode démonstration : les données sont enregistrées dans ce navigateur.{' '}
      <button type="button" className="link-button" onClick={reset}>
        Réinitialiser la démo
      </button>
    </p>
  );
}
