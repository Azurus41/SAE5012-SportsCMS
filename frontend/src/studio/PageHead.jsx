// En-tête commun aux pages du studio : titre, phrase d'aide et action principale (children).
export default function PageHead({ title, text, children }) {
  return (
    <header className="studio-head">
      <div>
        <h1>{title}</h1>
        {text && <p className="muted">{text}</p>}
      </div>
      {children}
    </header>
  );
}
