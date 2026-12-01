/*
 * Textes des outils de mesure de la Persona Photo : Échantillonneur de couleur et Règle.
 */

export const frMeasure = {
  'tool.colorSampler': 'Échantillonneur de couleur',
  'tool.ruler': 'Règle',
  'hint.colorSampler':
    'clic pour poser un point de mesure (4 au plus), glisser pour le déplacer, Alt+clic pour le retirer.',
  'hint.ruler': 'glisser pour mesurer une distance et un angle. Maj aimante l’angle par pas de 15°.',
  'tip.colorSampler.desc': 'Suivez la couleur de quatre points à la fois.',
  'tip.colorSampler.how':
    '**Cliquer** pour poser un point, **glisser** pour le déplacer, **Alt+clic** pour le retirer.',
  'tip.ruler.desc': 'Mesurez une distance et un angle.',
  'tip.ruler.how': '**Glisser** pour tracer. **Maj** aimante l’angle par pas de 15°.',
  'measure.clear': 'Effacer',
  'measure.empty': 'Aucun point : cliquez sur l’image.',
  'measure.rulerEmpty': 'Glissez sur l’image pour mesurer.',
  'measure.length': 'L',
  'measure.angle': 'A',
  'measure.point': 'Point {n}',
} as const;

export type MessageKeyMeasure = keyof typeof frMeasure;

export const enMeasure: Record<MessageKeyMeasure, string> = {
  'tool.colorSampler': 'Color Sampler',
  'tool.ruler': 'Ruler',
  'hint.colorSampler': 'click to drop a sample point (up to 4), drag to move it, Alt+click to remove it.',
  'hint.ruler': 'drag to measure a distance and an angle. Shift snaps the angle to 15° steps.',
  'tip.colorSampler.desc': 'Track the color of up to four points at once.',
  'tip.colorSampler.how': '**Click** to drop a point, **drag** to move it, **Alt+click** to remove it.',
  'tip.ruler.desc': 'Measure a distance and an angle.',
  'tip.ruler.how': '**Drag** to measure. **Shift** snaps the angle to 15° steps.',
  'measure.clear': 'Clear',
  'measure.empty': 'No point yet: click the image.',
  'measure.rulerEmpty': 'Drag on the image to measure.',
  'measure.length': 'L',
  'measure.angle': 'A',
  'measure.point': 'Point {n}',
};
