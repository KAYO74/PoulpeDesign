/*
 * Textes de la Grille de perspective.
 */

export const frGrid = {
  'tool.perspectiveGrid': 'Grille de perspective',
  'hint.perspectiveGrid':
    'clic pour poser la grille, glisser un point de fuite ou l’horizon pour les déplacer, Alt+clic pour la retirer.',
  'tip.perspectiveGrid.desc': 'Des droites de fuite pour dessiner en perspective.',
  'tip.perspectiveGrid.how':
    '**Cliquer** pour poser la grille, **glisser** un point de fuite ou l’horizon pour les déplacer, **Alt**+**Cliquer** pour la retirer.',
  'grid.mode': 'Points de fuite',
  'grid.one': 'Un point',
  'grid.two': 'Deux points',
  'grid.density': 'Droites',
  'grid.remove': 'Retirer',
};

export const enGrid: Record<keyof typeof frGrid, string> = {
  'tool.perspectiveGrid': 'Perspective Grid',
  'hint.perspectiveGrid':
    'click to place the grid, drag a vanishing point or the horizon to move them, Alt+click to remove it.',
  'tip.perspectiveGrid.desc': 'Vanishing lines to draw in perspective.',
  'tip.perspectiveGrid.how':
    '**Click** to place the grid, **drag** a vanishing point or the horizon to move them, **Alt**+**Click** to remove it.',
  'grid.mode': 'Vanishing points',
  'grid.one': 'One point',
  'grid.two': 'Two points',
  'grid.density': 'Lines',
  'grid.remove': 'Remove',
};

export type MessageKeyGrid = keyof typeof frGrid;
