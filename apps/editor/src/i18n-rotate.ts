/*
 * Textes de la rotation de la vue.
 */

export const frRotate = {
  'tool.rotateView': 'Rotation de la vue',
  'hint.rotateView':
    'glisser pour tourner la zone de travail, Maj aimante par 15°, double-clic pour remettre droit.',
  'tip.rotateView.desc': 'Tournez la zone de travail sans toucher au document.',
  'tip.rotateView.how':
    '**Glisser** pour tourner, **Maj** pour aimanter par 15°, **double-clic** pour remettre droit.',
  'rotate.angle': 'Angle',
  'rotate.left90': '−90°',
  'rotate.right90': '+90°',
  'rotate.reset': 'Remettre droit',
  'rotate.hint': 'Seule la vue tourne, pas le document.',
  'view.rotateLeft': 'Tourner la vue à gauche (15°)',
  'view.rotateRight': 'Tourner la vue à droite (15°)',
  'view.rotateReset': 'Remettre la vue droite',
  'view.rotateTool': 'Rotation de la vue',
} as const;

export type MessageKeyRotate = keyof typeof frRotate;

export const enRotate: Record<MessageKeyRotate, string> = {
  'tool.rotateView': 'Rotate View',
  'hint.rotateView': 'drag to rotate the work area, Shift snaps to 15°, double-click to reset.',
  'tip.rotateView.desc': 'Rotate the work area without touching the document.',
  'tip.rotateView.how': '**Drag** to rotate, **Shift** to snap to 15°, **double-click** to reset.',
  'rotate.angle': 'Angle',
  'rotate.left90': '−90°',
  'rotate.right90': '+90°',
  'rotate.reset': 'Reset',
  'rotate.hint': 'Only the view rotates, not the document.',
  'view.rotateLeft': 'Rotate View Left (15°)',
  'view.rotateRight': 'Rotate View Right (15°)',
  'view.rotateReset': 'Reset View Rotation',
  'view.rotateTool': 'Rotate View',
};
