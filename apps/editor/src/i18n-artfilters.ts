/*
 * Textes de la galerie de filtres et des filtres artistiques.
 */

export const frArtFilters = {
  'edit.filterGallery': 'Galerie de filtres…',
  'menu.artFilters': 'Filtres artistiques',
  'fgal.title': 'Galerie de filtres',
  'fgal.hint': 'Choisissez un filtre : vous réglerez ensuite son effet avec un aperçu sur la photo.',
  'fgal.loading': 'Préparation des aperçus…',
  'adjust.motionBlur': 'Flou de mouvement',
  'adjust.radialBlur': 'Flou radial',
  'adjust.twirl': 'Torsion',
  'adjust.wave': 'Vague',
  'adjust.oilPaint': 'Peinture à l’huile',
  'adjust.findEdges': 'Contours',
  'adjust.emboss': 'Relief',
  'adjust.halftone': 'Trame de points',
  'adjust.crystallize': 'Cristaux',
  'adjust.glow': 'Halo lumineux',
  'param.distance': 'Distance',
  'param.angle': 'Angle',
  'param.zoom': 'Effet de zoom',
  'param.amplitude': 'Amplitude',
  'param.wavelength': 'Longueur d’onde',
  'param.strength': 'Force',
  'param.depth': 'Profondeur',
};

export type MessageKeyArtFilters = keyof typeof frArtFilters;

export const enArtFilters: Record<MessageKeyArtFilters, string> = {
  'edit.filterGallery': 'Filter gallery…',
  'menu.artFilters': 'Artistic filters',
  'fgal.title': 'Filter gallery',
  'fgal.hint': 'Pick a filter: you will then adjust its effect with a preview on the photo.',
  'fgal.loading': 'Preparing previews…',
  'adjust.motionBlur': 'Motion blur',
  'adjust.radialBlur': 'Radial blur',
  'adjust.twirl': 'Twirl',
  'adjust.wave': 'Wave',
  'adjust.oilPaint': 'Oil paint',
  'adjust.findEdges': 'Find edges',
  'adjust.emboss': 'Emboss',
  'adjust.halftone': 'Halftone',
  'adjust.crystallize': 'Crystallize',
  'adjust.glow': 'Glow',
  'param.distance': 'Distance',
  'param.angle': 'Angle',
  'param.zoom': 'Zoom effect',
  'param.amplitude': 'Amplitude',
  'param.wavelength': 'Wavelength',
  'param.strength': 'Strength',
  'param.depth': 'Depth',
};
