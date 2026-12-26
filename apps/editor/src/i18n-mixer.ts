/*
 * Textes du pinceau mélangeur de la Persona Photo.
 */

export const frMixer = {
  'tool.mixer': 'Pinceau mélangeur',
  'history.mixer': 'Pinceau mélangeur',
  'hint.mixer': 'glisser pour peindre la couleur principale et la mélanger aux couleurs du calque.',
  'tip.mixer.desc': 'Mélangez la peinture aux couleurs de l’image, comme de la peinture fraîche.',
  'tip.mixer.how':
    '**Glisser** pour peindre et mélanger. **Humidité** : plus elle est forte, plus le pinceau reprend les couleurs traversées. **Maj**+**Cliquer** : trait droit.',
  'ctx.wetness': 'Humidité',
};

export const enMixer: Record<keyof typeof frMixer, string> = {
  'tool.mixer': 'Mixer Brush',
  'history.mixer': 'Mixer Brush',
  'hint.mixer': 'drag to paint the main color and blend it with the layer’s colors.',
  'tip.mixer.desc': 'Blend paint with the colors of the image, like wet paint.',
  'tip.mixer.how':
    '**Drag** to paint and mix. **Wetness**: the higher it is, the more the brush picks up the colors it crosses. **Shift**+**Click**: straight line.',
  'ctx.wetness': 'Wetness',
};

export type MessageKeyMixer = keyof typeof frMixer;
