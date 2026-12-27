# Langues de l'interface

Le français et l'anglais sont dans l'appli (`apps/editor/src/i18n*.ts`, `src/tools/*/i18n.ts`). Les autres langues
(espagnol, allemand, italien, portugais) sont des fichiers `apps/editor/src/locales/<code>.ts`, chargés à la demande :
ils ne ralentissent pas le démarrage.

- Une clé absente d'une langue s'affiche en anglais (puis en français si l'anglais manque aussi).
- Garder les marqueurs `{n}`, `{name}`… tels quels dans les traductions.
- Ajouter une langue : un fichier dans `src/locales/`, une ligne dans `LANGS` et dans `loaders` (`src/i18n.ts`).
  Elle apparaît seule dans la fenêtre du premier lancement et dans Édition > Préférences.
- Les catalogues bilingues (modèles, préréglages de la Bibliothèque) utilisent `baseLang()` : français, sinon anglais.
