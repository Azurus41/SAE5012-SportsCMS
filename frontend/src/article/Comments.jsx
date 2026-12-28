import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mutate, useApi } from '../api/index.js';
import can from '../auth/permissions.js';
import { formatDate, initials } from '../constants.js';
import { commentThreads } from '../data/commentThreads.js';

// Discussion sous l'article : commentaires et réponses sur un niveau.
export default function Comments({ article, users, user, run }) {
  const { data: comments = [] } = useApi(() => api.comments.list(article.id), [article.id]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState(null); // { id, rootId, name } du commentaire auquel on répond
  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(mutate(api.comments.add(article.id, text)), 'Commentaire publié.');
    if (ok) setText('');
  };
  const nameOf = (c) => users.find((u) => u.id === c.userId)?.name || 'Utilisateur supprimé';
  // Supprimer un commentaire supprime aussi ses réponses (côté serveur) : on prévient avant.
  const remove = (c, replyCount) => {
    if (replyCount > 0 && !window.confirm(`Supprimer ce commentaire et ses réponses (${replyCount}) ?`)) return;
    run(mutate(api.comments.remove(c.id)), 'Commentaire supprimé.');
  };
  const renderComment = (c, replyCount = 0) => (
    <div className="comment">
      <span className="avatar small" aria-hidden="true">
        {initials(nameOf(c))}
      </span>
      <div className="comment-body">
        <div className="comment-meta">
          <strong>{nameOf(c)}</strong>
          <span className="muted small">{formatDate(c.createdAt)}</span>
        </div>
        <p>{c.text}</p>
        <div className="comment-tools">
          {can.comment(user) && (
            <button
              type="button"
              className="link-button small"
              onClick={() => setReplyTo({ id: c.id, rootId: c.parentId || c.id, name: nameOf(c) })}
            >
              Répondre
            </button>
          )}
          {can.deleteComment(user, c) && (
            <button type="button" className="link-button small" onClick={() => remove(c, replyCount)}>
              Supprimer
            </button>
          )}
        </div>
      </div>
    </div>
  );
  return (
    <section className="discussion" aria-labelledby="discussion-title">
      <div className="discussion-heading">
        <h2 id="discussion-title" className="section-title">Discussion</h2>
        <p className="muted small">
          {comments.length} commentaire{comments.length > 1 ? 's' : ''}
        </p>
      </div>
      {can.comment(user) ? (
        <form className="comment-composer" onSubmit={submit}>
          <label className="sr-only" htmlFor="comment-field">
            Votre commentaire
          </label>
          <textarea
            id="comment-field"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Quel est votre avis ?"
            rows={3}
            maxLength={2000}
          />
          <div className="comment-actions">
            <p className="muted small">Gardez le ton réfléchi. Remettez en question les idées, pas les personnes.</p>
            <button className="btn btn-primary" type="submit" disabled={!text.trim()}>
              Publier le commentaire
            </button>
          </div>
        </form>
      ) : (
        <p className="muted small">
          <Link to={`/connexion?next=/articles/${article.slug}`} className="text-link">
            Connectez-vous
          </Link>{' '}
          pour commenter et noter les blocs.
        </p>
      )}
      <ul className="comment-list">
        {commentThreads(comments).map(({ comment, replies }) => (
          <li key={comment.id} className="comment-thread">
            {renderComment(comment, replies.length)}
            {replies.length > 0 && (
              <ul className="comment-replies" aria-label={`Réponses à ${nameOf(comment)}`}>
                {replies.map((r) => (
                  <li key={r.id}>{renderComment(r)}</li>
                ))}
              </ul>
            )}
            {replyTo?.rootId === comment.id && can.comment(user) && (
              <ReplyForm
                key={replyTo.id}
                name={replyTo.name}
                initialText={replyTo.id === comment.id ? '' : `@${replyTo.name} `}
                onCancel={() => setReplyTo(null)}
                onSubmit={async (value) => {
                  const ok = await run(mutate(api.comments.add(article.id, value, replyTo.id)), 'Réponse publiée.');
                  if (ok) setReplyTo(null);
                }}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReplyForm({ name, initialText, onSubmit, onCancel }) {
  const [text, setText] = useState(initialText);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await onSubmit(text);
    setBusy(false);
  };
  return (
    <form className="comment-composer comment-reply-form" onSubmit={submit}>
      <textarea
        aria-label={`Votre réponse à ${name}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Répondre à ${name}`}
        rows={2}
        maxLength={2000}
        autoFocus
        onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
      />
      <div className="comment-actions">
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          Annuler
        </button>
        <button className="btn btn-primary" type="submit" disabled={busy || !text.trim() || text.trim() === initialText.trim()}>
          Publier la réponse
        </button>
      </div>
    </form>
  );
}
