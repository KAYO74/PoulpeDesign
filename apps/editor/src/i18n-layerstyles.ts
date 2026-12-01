/*
 * Textes des styles de calque : satin, superpositions de couleur et de dégradé, contour.
 */

export const frLayerStyles = {
  'effects.satin': 'Satin',
  'effects.colorOverlay': 'Superposition de couleur',
  'effects.gradientOverlay': 'Superposition de dégradé',
  'effects.outline': 'Contour',
  'effects.width': 'Épaisseur',
  'effects.position': 'Position',
  'effects.position.outside': 'Extérieur',
  'effects.position.inside': 'Intérieur',
  'effects.position.center': 'Centré',
  'effects.from': 'Couleur de début',
  'effects.to': 'Couleur de fin',
  'effects.distance': 'Distance',
  'effects.size': 'Taille',
};

export type MessageKeyLayerStyles = keyof typeof frLayerStyles;

export const enLayerStyles: Record<MessageKeyLayerStyles, string> = {
  'effects.satin': 'Satin',
  'effects.colorOverlay': 'Colour overlay',
  'effects.gradientOverlay': 'Gradient overlay',
  'effects.outline': 'Outline',
  'effects.width': 'Width',
  'effects.position': 'Position',
  'effects.position.outside': 'Outside',
  'effects.position.inside': 'Inside',
  'effects.position.center': 'Centre',
  'effects.from': 'Start colour',
  'effects.to': 'End colour',
  'effects.distance': 'Distance',
  'effects.size': 'Size',
};
