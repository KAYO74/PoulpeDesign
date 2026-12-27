import { pickStartLanguage } from '../../startLanguage';
import { getLang, LANGS } from '../../i18n';
import { Modal } from './Modal';

/** Premier lancement de l'appli de bureau sans langue choisie à l'installation. */
export function LanguageDialog() {
  const lang = getLang();
  return (
    <Modal title="Langue · Language" onClose={() => void pickStartLanguage(lang)}>
      <p>
        Choisissez la langue de Poulpe Design.
        <br />
        Choose the language of Poulpe Design.
      </p>
      <p className="note">
        Vous pourrez la changer dans Édition &gt; Préférences.
        <br />
        You can change it later in Edit &gt; Preferences.
      </p>
      <div className="lang-grid">
        {LANGS.map((l) => (
          <button
            key={l.code}
            className={`btn${lang === l.code ? ' primary' : ''}`}
            data-testid={`start-lang-${l.code}`}
            onClick={() => void pickStartLanguage(l.code)}
          >
            {l.name}
          </button>
        ))}
      </div>
    </Modal>
  );
}
