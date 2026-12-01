/*
 * Textes des variables de couleur et de leurs modes.
 */

export const frColorVars = {
  'edit.colorVariables': 'Variables de couleur…',
  'history.colorVar': 'Variable de couleur',
  'history.colorMode': 'Mode de couleur',
  'colorvar.title': 'Variables de couleur',
  'colorvar.hint':
    "Une variable a une couleur par mode (clair, sombre…). Liez-y des objets depuis le panneau Couleur : changer de mode les recolore tous d'un coup.",
  'colorvar.empty': 'Aucune variable. Ajoutez-en une, puis liez-y des objets depuis le panneau Couleur.',
  'colorvar.section': 'Variables',
  'colorvar.manage': 'Gérer les variables…',
  'colorvar.new': 'Nouvelle variable de cette couleur',
  'colorvar.bind': 'Lier à la variable « {name} »',
  'colorvar.mode': 'Mode',
  'colorvar.modeLight': 'Clair',
  'colorvar.defaultName': 'Variable {n}',
  'colorvar.defaultMode': 'Mode {n}',
  'colorvar.name': 'Nom de la variable',
  'colorvar.modeName': 'Nom du mode',
  'colorvar.active': 'Actif',
  'colorvar.use': 'Utiliser',
  'colorvar.usage': "Nombre d'objets liés",
  'colorvar.delete': 'Supprimer la variable',
  'colorvar.deleteMode': 'Supprimer le mode',
  'colorvar.add': 'Ajouter une variable',
  'colorvar.addMode': 'Ajouter un mode',
  'colorvar.done': 'Terminé',
};

export type MessageKeyColorVars = keyof typeof frColorVars;

export const enColorVars: Record<MessageKeyColorVars, string> = {
  'edit.colorVariables': 'Colour variables…',
  'history.colorVar': 'Colour variable',
  'history.colorMode': 'Colour mode',
  'colorvar.title': 'Colour variables',
  'colorvar.hint':
    'A variable has one colour per mode (light, dark…). Bind objects to it from the Colour panel: switching mode recolours them all at once.',
  'colorvar.empty': 'No variables yet. Add one, then bind objects to it from the Colour panel.',
  'colorvar.section': 'Variables',
  'colorvar.manage': 'Manage variables…',
  'colorvar.new': 'New variable from this colour',
  'colorvar.bind': 'Bind to variable “{name}”',
  'colorvar.mode': 'Mode',
  'colorvar.modeLight': 'Light',
  'colorvar.defaultName': 'Variable {n}',
  'colorvar.defaultMode': 'Mode {n}',
  'colorvar.name': 'Variable name',
  'colorvar.modeName': 'Mode name',
  'colorvar.active': 'Active',
  'colorvar.use': 'Use',
  'colorvar.usage': 'Objects bound',
  'colorvar.delete': 'Delete variable',
  'colorvar.deleteMode': 'Delete mode',
  'colorvar.add': 'Add variable',
  'colorvar.addMode': 'Add mode',
  'colorvar.done': 'Done',
};
