/*
 * Textes de l'outil Cote.
 */

export const frDimension = {
  'tool.dimension': 'Cote',
  'history.dimension': 'Cote',
  'hint.dimension': 'glisser d’un point à l’autre pour poser une cote. Maj aimante l’angle par pas de 15°.',
  'tip.dimension.desc': 'Posez une cote : un trait avec sa longueur écrite.',
  'tip.dimension.how':
    '**Glisser** d’un point à l’autre. **Maj** aimante l’angle par pas de 15°. La cote est un groupe : changez son texte ou sa couleur comme le reste.',
  'dimension.name': 'Cote',
  'dimension.line': 'Trait de cote',
  'dimension.label': 'Longueur',
};

export const enDimension: Record<keyof typeof frDimension, string> = {
  'tool.dimension': 'Dimension',
  'history.dimension': 'Dimension',
  'hint.dimension':
    'drag from one point to another to place a dimension. Shift snaps the angle to 15° steps.',
  'tip.dimension.desc': 'Place a dimension: a line with its length written next to it.',
  'tip.dimension.how':
    '**Drag** from one point to another. **Shift** snaps the angle to 15° steps. The dimension is a group: change its text or color like anything else.',
  'dimension.name': 'Dimension',
  'dimension.line': 'Dimension line',
  'dimension.label': 'Length',
};

export type MessageKeyDimension = keyof typeof frDimension;
