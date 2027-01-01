import { useEffect } from 'react';
import { Link } from 'react-router-dom';

// Textes légaux du site. Ils décrivent ce que fait réellement l'application :
// toute nouvelle donnée enregistrée par le back doit être ajoutée ici.
const UPDATED = '1er janvier 2027';
const CONTACT_URL = 'https://github.com/Azurus41/SAE5012-SportsCMS/issues';

function LegalPage({ title, intro, children }) {
  useEffect(() => {
    document.title = `${title} · Touchline`;
    return () => {
      document.title = 'Touchline';
    };
  }, [title]);

  return (
    <article className="container legal-page">
      <header>
        <h1 className="page-title">{title}</h1>
        <p className="lead-sm">{intro}</p>
        <p className="muted small">Mis à jour le {UPDATED}.</p>
      </header>
      {children}
    </article>
  );
}

function Contact() {
  return (
    <p>
      Écrivez-nous sur la <a href={CONTACT_URL}>page de contact du projet</a>. Elle est publique : n’y mettez ni adresse e-mail,
      ni mot de passe, ni autre donnée personnelle. Indiquez seulement le nom affiché de votre compte et votre demande.
    </p>
  );
}

export function PrivacyPage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      intro="Lire les articles ne demande aucun compte. Nous n’utilisons ni publicité ni outil de mesure d’audience."
    >
      <section>
        <h2>Qui est responsable</h2>
        <p>
          Touchline est un projet étudiant du BUT Métiers du multimédia et de l’internet (IUT de Blois, Université de Tours). L’équipe
          du projet décide de l’usage des données décrites ici.
        </p>
      </section>
      <section>
        <h2>Ce que nous enregistrons</h2>
        <div className="legal-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Données</th>
                <th scope="col">Pourquoi</th>
                <th scope="col">Qui les voit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Nom affiché, rôle et date d’inscription</td>
                <td>Gérer votre compte et signer vos contributions</td>
                <td>Nom, rôle et suspension éventuelle : tout le monde. Date : les administrateurs.</td>
              </tr>
              <tr>
                <td>Adresse e-mail</td>
                <td>Vous connecter et vous envoyer un lien de réinitialisation</td>
                <td>Vous et les administrateurs</td>
              </tr>
              <tr>
                <td>Mot de passe</td>
                <td>Vous connecter</td>
                <td>Personne : nous gardons seulement une empreinte, qui ne permet pas de le retrouver</td>
              </tr>
              <tr>
                <td>Articles, images et fichiers de données déposés, commentaires</td>
                <td>Les afficher sur le site</td>
                <td>Tout le monde. Brouillons : la rédaction et les administrateurs.</td>
              </tr>
              <tr>
                <td>Notes données aux blocs</td>
                <td>Calculer la moyenne affichée</td>
                <td>Notes anonymes : tout le monde. Auteur de la note : vous et les administrateurs.</td>
              </tr>
              <tr>
                <td>Signalements</td>
                <td>Modérer les articles</td>
                <td>Les administrateurs</td>
              </tr>
              <tr>
                <td>Adresse IP</td>
                <td>Limiter les tentatives de connexion, d’inscription et de réinitialisation</td>
                <td>L’équipe technique et l’hébergeur</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Ces données servent à fournir le service que vous demandez en créant un compte. L’adresse IP sert à protéger le site, ce qui
          relève de notre intérêt légitime. Nous ne vendons aucune donnée.
        </p>
      </section>
      <section>
        <h2>Cookies et stockage du navigateur</h2>
        <ul>
          <li>
            <strong>Un cookie de session</strong> (<code>TOUCHLINE_SESSION</code>) vous garde connecté. Il disparaît à la fermeture du
            navigateur.
          </li>
          <li>
            <strong>Vos favoris</strong> restent dans votre navigateur et ne nous sont pas envoyés. Effacer les données du site les
            supprime.
          </li>
        </ul>
        <p>Ces deux éléments sont nécessaires aux fonctions que vous utilisez : aucun bandeau de consentement n’est donc affiché.</p>
      </section>
      <section>
        <h2>Où sont les données et combien de temps</h2>
        <p>
          Les comptes et les contenus sont hébergés en France par alwaysdata. Une copie de l’interface est aussi distribuée par Vercel,
          société américaine : si vous passez par cette adresse, vos requêtes transitent par ses serveurs.
        </p>
        <p>
          Les données d’un compte sont gardées tant qu’il existe. Un lien de réinitialisation expire au bout d’une heure. Vous pouvez
          supprimer vous-même vos commentaires.
        </p>
      </section>
      <section>
        <h2>Vos droits</h2>
        <p>
          Vous pouvez demander à consulter, corriger, récupérer ou supprimer vos données, ou vous opposer à leur usage. La suppression
          d’un compte n’est pas automatique : l’équipe la fait à votre demande.
        </p>
        <Contact />
        <p>
          Si la réponse ne vous convient pas, vous pouvez adresser une réclamation à la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.
        </p>
      </section>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="Conditions d’utilisation" intro="Les règles du jeu pour lire, noter, commenter et publier sur Touchline.">
      <section>
        <h2>Le site</h2>
        <p>
          Touchline est un projet étudiant, gratuit et sans but commercial, réalisé dans le cadre du BUT Métiers du multimédia et de
          l’internet (IUT de Blois, Université de Tours).
        </p>
        <p>
          Hébergement du site et des données : ALWAYSDATA, SARL, 91 rue du Faubourg Saint-Honoré, 75008 Paris. Distribution d’une copie
          de l’interface : Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.
        </p>
      </section>
      <section>
        <h2>Votre compte</h2>
        <ul>
          <li>La lecture est libre. Un compte est nécessaire pour noter, commenter et signaler.</li>
          <li>Un nouveau compte est abonné. Un administrateur peut lui donner un autre rôle.</li>
          <li>Gardez votre mot de passe pour vous et choisissez-en un que vous n’utilisez pas ailleurs.</li>
        </ul>
      </section>
      <section>
        <h2>Ce que vous publiez</h2>
        <ul>
          <li>Vous restez propriétaire de vos textes et de vos images. Vous nous autorisez à les afficher sur le site.</li>
          <li>Publiez seulement des contenus et des données que vous avez le droit d’utiliser, et citez leur source.</li>
          <li>Les propos injurieux, haineux, trompeurs ou contraires à la loi sont interdits, comme le spam.</li>
        </ul>
      </section>
      <section>
        <h2>Modération</h2>
        <p>
          Tout abonné peut signaler un article. Les administrateurs peuvent retirer un article ou un commentaire, et suspendre un compte
          qui ne respecte pas ces règles.
        </p>
      </section>
      <section>
        <h2>Données et graphiques</h2>
        <p>
          Certains articles utilisent des données de démonstration, signalées comme « illustratives ». Ne vous appuyez pas dessus pour
          prendre une décision, par exemple pour un pari sportif. Les données ouvertes restent soumises à la licence de leur fournisseur.
        </p>
      </section>
      <section>
        <h2>Disponibilité</h2>
        <p>Le site peut être modifié, interrompu ou remis à zéro, notamment à la fin du projet. Gardez une copie de vos textes importants.</p>
      </section>
      <section>
        <h2>Données personnelles et contact</h2>
        <p>
          L’usage de vos données est décrit dans la <Link to="/confidentialite">politique de confidentialité</Link>.
        </p>
        <Contact />
      </section>
    </LegalPage>
  );
}
