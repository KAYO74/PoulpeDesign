/**
 * Icônes des outils et des espaces de travail, tirées de Lucide (https://lucide.dev, licence ISC,
 * compatible avec la MPL-2.0 ; voir docs/licences.md et LICENSE-lucide.md). Grille 24 × 24, trait 2.
 * Généré à partir de lucide-static 1.69.0 : nom du dessin Lucide puis ses formes.
 */
export type LucideNode = [
  tag: 'path' | 'circle' | 'rect' | 'line' | 'polyline' | 'polygon' | 'ellipse',
  attrs: Record<string, string | number>,
];

export const LUCIDE_TOOLS: Record<string, { lucide: string; nodes: LucideNode[] }> = {
  select: {
    lucide: 'mouse-pointer-2',
    nodes: [
      [
        'path',
        {
          d: 'M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z',
        },
      ],
    ],
  },
  direct: {
    lucide: 'mouse-pointer',
    nodes: [
      ['path', { d: 'M12.586 12.586 19 19' }],
      [
        'path',
        {
          d: 'M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z',
        },
      ],
    ],
  },
  artboard: {
    lucide: 'frame',
    nodes: [
      ['line', { x1: '22', x2: '2', y1: '6', y2: '6' }],
      ['line', { x1: '22', x2: '2', y1: '18', y2: '18' }],
      ['line', { x1: '6', x2: '6', y1: '2', y2: '22' }],
      ['line', { x1: '18', x2: '18', y1: '2', y2: '22' }],
    ],
  },
  pen: {
    lucide: 'pen-tool',
    nodes: [
      [
        'path',
        {
          d: 'm18 13-.654-4.736a4 4 0 00-2.756-3.266l-9.163-2.9a2 2 0 00-2.017.493l-.82.819a2 2 0 00-.492 2.017l2.9 9.163a4 4 0 003.266 2.756L13 18',
        },
      ],
      [
        'path',
        {
          d: 'M18.648 12.352a1.205 1.205 0 011.704 0l1.296 1.296a1.205 1.205 0 010 1.704l-6.296 6.296a1.205 1.205 0 01-1.704 0l-1.296-1.296a1.205 1.205 0 010-1.704z',
        },
      ],
      ['path', { d: 'm3 3 6.586 6.586' }],
      ['circle', { cx: '11', cy: '11', r: '2' }],
    ],
  },
  pencil: {
    lucide: 'pencil',
    nodes: [
      [
        'path',
        {
          d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
        },
      ],
      ['path', { d: 'm15 5 4 4' }],
    ],
  },
  vectorBrush: {
    lucide: 'highlighter',
    nodes: [
      ['path', { d: 'm9 11-6 6v3h9l3-3' }],
      ['path', { d: 'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4' }],
    ],
  },
  rect: { lucide: 'square', nodes: [['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }]] },
  roundRect: {
    lucide: 'rectangle-horizontal',
    nodes: [['rect', { width: '20', height: '12', x: '2', y: '6', rx: '2' }]],
  },
  ellipse: { lucide: 'circle', nodes: [['circle', { cx: '12', cy: '12', r: '10' }]] },
  triangle: {
    lucide: 'triangle',
    nodes: [['path', { d: 'M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z' }]],
  },
  polygon: {
    lucide: 'hexagon',
    nodes: [
      [
        'path',
        {
          d: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z',
        },
      ],
    ],
  },
  star: {
    lucide: 'star',
    nodes: [
      [
        'path',
        {
          d: 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z',
        },
      ],
    ],
  },
  arrow: {
    lucide: 'arrow-right',
    nodes: [
      ['path', { d: 'M5 12h14' }],
      ['path', { d: 'm12 5 7 7-7 7' }],
    ],
  },
  callout: {
    lucide: 'message-square',
    nodes: [
      [
        'path',
        {
          d: 'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z',
        },
      ],
    ],
  },
  donut: {
    lucide: 'circle-dot',
    nodes: [
      ['circle', { cx: '12', cy: '12', r: '1' }],
      ['circle', { cx: '12', cy: '12', r: '10' }],
    ],
  },
  pie: {
    lucide: 'chart-pie',
    nodes: [
      [
        'path',
        {
          d: 'M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z',
        },
      ],
      ['path', { d: 'M21.21 15.89A10 10 0 1 1 8 2.83' }],
    ],
  },
  cog: {
    lucide: 'cog',
    nodes: [
      ['path', { d: 'M11 10.27 7 3.34' }],
      ['path', { d: 'm11 13.73-4 6.93' }],
      ['path', { d: 'M12 22v-2' }],
      ['path', { d: 'M12 2v2' }],
      ['path', { d: 'M14 12h8' }],
      ['path', { d: 'm17 20.66-1-1.73' }],
      ['path', { d: 'm17 3.34-1 1.73' }],
      ['path', { d: 'M2 12h2' }],
      ['path', { d: 'm20.66 17-1.73-1' }],
      ['path', { d: 'm20.66 7-1.73 1' }],
      ['path', { d: 'm3.34 17 1.73-1' }],
      ['path', { d: 'm3.34 7 1.73 1' }],
      ['circle', { cx: '12', cy: '12', r: '2' }],
      ['circle', { cx: '12', cy: '12', r: '8' }],
    ],
  },
  cloud: { lucide: 'cloud', nodes: [['path', { d: 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z' }]] },
  heart: {
    lucide: 'heart',
    nodes: [
      [
        'path',
        {
          d: 'M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5',
        },
      ],
    ],
  },
  spiral: {
    lucide: 'tornado',
    nodes: [
      ['path', { d: 'M21 4H3' }],
      ['path', { d: 'M18 8H6' }],
      ['path', { d: 'M19 12H9' }],
      ['path', { d: 'M16 16h-6' }],
      ['path', { d: 'M11 20H9' }],
    ],
  },
  line: { lucide: 'minus', nodes: [['path', { d: 'M5 12h14' }]] },
  knife: {
    lucide: 'slice',
    nodes: [
      [
        'path',
        { d: 'M11 16.586V19a1 1 0 0 1-1 1H2L18.37 3.63a1 1 0 1 1 3 3l-9.663 9.663a1 1 0 0 1-1.414 0L8 14' },
      ],
    ],
  },
  scissors: {
    lucide: 'scissors',
    nodes: [
      ['circle', { cx: '6', cy: '6', r: '3' }],
      ['path', { d: 'M8.12 8.12 12 12' }],
      ['path', { d: 'M20 4 8.12 15.88' }],
      ['circle', { cx: '6', cy: '18', r: '3' }],
      ['path', { d: 'M14.8 14.8 20 20' }],
    ],
  },
  corner: {
    lucide: 'radius',
    nodes: [
      ['path', { d: 'M20.34 17.52a10 10 0 1 0-2.82 2.82' }],
      ['circle', { cx: '19', cy: '19', r: '2' }],
      ['path', { d: 'm13.41 13.41 4.18 4.18' }],
      ['circle', { cx: '12', cy: '12', r: '2' }],
    ],
  },
  shapeBuilder: {
    lucide: 'combine',
    nodes: [
      ['path', { d: 'M14 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1' }],
      ['path', { d: 'M19 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1' }],
      ['path', { d: 'm7 15 3 3' }],
      ['path', { d: 'm7 21 3-3H5a2 2 0 0 1-2-2v-2' }],
      ['rect', { x: '14', y: '14', width: '7', height: '7', rx: '1' }],
      ['rect', { x: '3', y: '3', width: '7', height: '7', rx: '1' }],
    ],
  },
  vectorCrop: {
    lucide: 'crop',
    nodes: [
      ['path', { d: 'M6 2v14a2 2 0 0 0 2 2h14' }],
      ['path', { d: 'M18 22V8a2 2 0 0 0-2-2H2' }],
    ],
  },
  vectorFill: {
    lucide: 'paint-bucket',
    nodes: [
      ['path', { d: 'M11 7 6 2' }],
      ['path', { d: 'M18.992 12H2.041' }],
      [
        'path',
        {
          d: 'M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595',
        },
      ],
      [
        'path',
        {
          d: 'm8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33',
        },
      ],
    ],
  },
  gradient: {
    lucide: 'blend',
    nodes: [
      ['circle', { cx: '15', cy: '9', r: '7' }],
      ['circle', { cx: '9', cy: '15', r: '7' }],
    ],
  },
  mesh: {
    lucide: 'grid-3x3',
    nodes: [
      ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
      ['path', { d: 'M3 9h18' }],
      ['path', { d: 'M3 15h18' }],
      ['path', { d: 'M9 3v18' }],
      ['path', { d: 'M15 3v18' }],
    ],
  },
  transparency: {
    lucide: 'contrast',
    nodes: [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['path', { d: 'M12 18a6 6 0 0 0 0-12v12z' }],
    ],
  },
  contour: {
    lucide: 'vector-square',
    nodes: [
      ['path', { d: 'M17.055 4.533a24 24 0 00-10.11 0' }],
      ['path', { d: 'M19.467 17.055a24 24 0 000-10.11' }],
      ['path', { d: 'M4.533 6.945a24 24 0 000 10.11' }],
      ['path', { d: 'M6.945 19.467a24 24 0 0010.11 0' }],
      ['circle', { cx: '19', cy: '19', r: '2' }],
      ['circle', { cx: '19', cy: '5', r: '2' }],
      ['circle', { cx: '5', cy: '19', r: '2' }],
      ['circle', { cx: '5', cy: '5', r: '2' }],
    ],
  },
  strokeWidth: {
    lucide: 'line-squiggle',
    nodes: [
      ['path', { d: 'M7 3.5c5-2 7 2.5 3 4C1.5 10 2 15 5 16c5 2 9-10 14-7s.5 13.5-4 12c-5-2.5.5-11 6-2' }],
    ],
  },
  text: {
    lucide: 'type',
    nodes: [
      ['path', { d: 'M12 4v16' }],
      ['path', { d: 'M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2' }],
      ['path', { d: 'M9 20h6' }],
    ],
  },
  frameText: {
    lucide: 'text-cursor-input',
    nodes: [
      ['path', { d: 'M12 20h-1a2 2 0 0 1-2-2 2 2 0 0 1-2 2H6' }],
      ['path', { d: 'M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7' }],
      ['path', { d: 'M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1' }],
      ['path', { d: 'M6 4h1a2 2 0 0 1 2 2 2 2 0 0 1 2-2h1' }],
      ['path', { d: 'M9 6v12' }],
    ],
  },
  image: {
    lucide: 'image',
    nodes: [
      ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2', ry: '2' }],
      ['circle', { cx: '9', cy: '9', r: '2' }],
      ['path', { d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' }],
    ],
  },
  rotateView: {
    lucide: 'rotate-cw',
    nodes: [
      ['path', { d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8' }],
      ['path', { d: 'M21 3v5h-5' }],
    ],
  },
  colorSampler: {
    lucide: 'locate',
    nodes: [
      ['line', { x1: '2', x2: '5', y1: '12', y2: '12' }],
      ['line', { x1: '19', x2: '22', y1: '12', y2: '12' }],
      ['line', { x1: '12', x2: '12', y1: '2', y2: '5' }],
      ['line', { x1: '12', x2: '12', y1: '19', y2: '22' }],
      ['circle', { cx: '12', cy: '12', r: '7' }],
      ['circle', { cx: '12', cy: '12', r: '2' }],
    ],
  },
  perspectiveGrid: {
    lucide: 'perspective',
    nodes: [
      ['path', { d: 'M2 10h20' }],
      ['path', { d: 'M12 10 3 21' }],
      ['path', { d: 'M12 10v11' }],
      ['path', { d: 'm12 10 9 11' }],
      ['circle', { cx: '12', cy: '10', r: '1.5' }],
    ],
  },
  dimension: {
    lucide: 'move-horizontal',
    nodes: [
      ['path', { d: 'M3 6v12' }],
      ['path', { d: 'M21 6v12' }],
      ['path', { d: 'M3 12h18' }],
      ['path', { d: 'm7 9-3 3 3 3' }],
      ['path', { d: 'm17 9 3 3-3 3' }],
    ],
  },
  counter: {
    lucide: 'hash',
    nodes: [
      ['line', { x1: '4', x2: '20', y1: '9', y2: '9' }],
      ['line', { x1: '4', x2: '20', y1: '15', y2: '15' }],
      ['line', { x1: '10', x2: '8', y1: '3', y2: '21' }],
      ['line', { x1: '16', x2: '14', y1: '3', y2: '21' }],
    ],
  },
  note: {
    lucide: 'sticky-note',
    nodes: [
      [
        'path',
        {
          d: 'M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z',
        },
      ],
      ['path', { d: 'M15 3v5a1 1 0 0 0 1 1h5' }],
    ],
  },
  ruler: {
    lucide: 'ruler-dimension-line',
    nodes: [
      ['path', { d: 'M5 19 19 5' }],
      ['path', { d: 'm3 17 4 4' }],
      ['path', { d: 'm17 3 4 4' }],
      ['path', { d: 'm9.5 14.5 1.5 1.5' }],
      ['path', { d: 'm12.5 11.5 1.5 1.5' }],
    ],
  },
  eyedropper: {
    lucide: 'pipette',
    nodes: [
      [
        'path',
        {
          d: 'm12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12',
        },
      ],
      ['path', { d: 'm18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z' }],
      ['path', { d: 'm2 22 .414-.414' }],
    ],
  },
  stylePicker: {
    lucide: 'paintbrush-vertical',
    nodes: [
      ['path', { d: 'M10 2v2' }],
      ['path', { d: 'M14 2v4' }],
      ['path', { d: 'M17 2a1 1 0 0 1 1 1v9H6V3a1 1 0 0 1 1-1z' }],
      [
        'path',
        {
          d: 'M6 12a1 1 0 0 0-1 1v1a2 2 0 0 0 2 2h2a1 1 0 0 1 1 1v2.9a2 2 0 1 0 4 0V17a1 1 0 0 1 1-1h2a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1',
        },
      ],
    ],
  },
  hand: {
    lucide: 'hand',
    nodes: [
      ['path', { d: 'M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2' }],
      ['path', { d: 'M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2' }],
      ['path', { d: 'M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8' }],
      [
        'path',
        {
          d: 'M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
        },
      ],
    ],
  },
  zoom: {
    lucide: 'zoom-in',
    nodes: [
      ['circle', { cx: '11', cy: '11', r: '8' }],
      ['line', { x1: '21', x2: '16.65', y1: '21', y2: '16.65' }],
      ['line', { x1: '11', x2: '11', y1: '8', y2: '14' }],
      ['line', { x1: '8', x2: '14', y1: '11', y2: '11' }],
    ],
  },
  table: {
    lucide: 'table',
    nodes: [
      ['path', { d: 'M12 3v18' }],
      ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
      ['path', { d: 'M3 9h18' }],
      ['path', { d: 'M3 15h18' }],
    ],
  },
  pictureFrameRect: {
    lucide: 'image-plus',
    nodes: [
      ['path', { d: 'M16 5h6' }],
      ['path', { d: 'M19 2v6' }],
      ['path', { d: 'M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5' }],
      ['path', { d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' }],
      ['circle', { cx: '9', cy: '9', r: '2' }],
    ],
  },
  pictureFrameEllipse: {
    lucide: 'circle-user',
    nodes: [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['circle', { cx: '12', cy: '10', r: '3' }],
      ['path', { d: 'M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662' }],
    ],
  },
  crop: {
    lucide: 'crop',
    nodes: [
      ['path', { d: 'M6 2v14a2 2 0 0 0 2 2h14' }],
      ['path', { d: 'M18 22V8a2 2 0 0 0-2-2H2' }],
    ],
  },
  straighten: {
    lucide: 'ruler',
    nodes: [
      [
        'path',
        {
          d: 'M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z',
        },
      ],
      ['path', { d: 'm14.5 12.5 2-2' }],
      ['path', { d: 'm11.5 9.5 2-2' }],
      ['path', { d: 'm8.5 6.5 2-2' }],
      ['path', { d: 'm17.5 15.5 2-2' }],
    ],
  },
  perspective: {
    lucide: 'rotate-3d',
    nodes: [
      ['path', { d: 'm15.194 13.707 3.814 1.86-1.86 3.814' }],
      ['path', { d: 'M16.47214 7.52786 A 5 10 0 1 0 13 21.79796' }],
      ['path', { d: 'M21.79796 11 A 10 5 0 1 0 19 15.57071' }],
    ],
  },
  marqueeRect: {
    lucide: 'square-dashed',
    nodes: [
      ['path', { d: 'M5 3a2 2 0 0 0-2 2' }],
      ['path', { d: 'M19 3a2 2 0 0 1 2 2' }],
      ['path', { d: 'M21 19a2 2 0 0 1-2 2' }],
      ['path', { d: 'M5 21a2 2 0 0 1-2-2' }],
      ['path', { d: 'M9 3h1' }],
      ['path', { d: 'M9 21h1' }],
      ['path', { d: 'M14 3h1' }],
      ['path', { d: 'M14 21h1' }],
      ['path', { d: 'M3 9v1' }],
      ['path', { d: 'M21 9v1' }],
      ['path', { d: 'M3 14v1' }],
      ['path', { d: 'M21 14v1' }],
    ],
  },
  marqueeRow: {
    lucide: 'rectangle-horizontal',
    nodes: [
      ['path', { d: 'M2 12h3' }],
      ['path', { d: 'M8 12h3' }],
      ['path', { d: 'M13 12h3' }],
      ['path', { d: 'M19 12h3' }],
      ['path', { d: 'M12 7v10' }],
    ],
  },
  marqueeCol: {
    lucide: 'rectangle-vertical',
    nodes: [
      ['path', { d: 'M12 2v3' }],
      ['path', { d: 'M12 8v3' }],
      ['path', { d: 'M12 13v3' }],
      ['path', { d: 'M12 19v3' }],
      ['path', { d: 'M7 12h10' }],
    ],
  },
  marqueeEllipse: {
    lucide: 'circle-dashed',
    nodes: [
      ['path', { d: 'M10.1 2.182a10 10 0 0 1 3.8 0' }],
      ['path', { d: 'M13.9 21.818a10 10 0 0 1-3.8 0' }],
      ['path', { d: 'M17.609 3.721a10 10 0 0 1 2.69 2.7' }],
      ['path', { d: 'M2.182 13.9a10 10 0 0 1 0-3.8' }],
      ['path', { d: 'M20.279 17.609a10 10 0 0 1-2.7 2.69' }],
      ['path', { d: 'M21.818 10.1a10 10 0 0 1 0 3.8' }],
      ['path', { d: 'M3.721 6.391a10 10 0 0 1 2.7-2.69' }],
      ['path', { d: 'M6.391 20.279a10 10 0 0 1-2.69-2.7' }],
    ],
  },
  lasso: {
    lucide: 'lasso',
    nodes: [
      ['path', { d: 'M3.704 14.467a10 8 0 1 1 3.115 2.375' }],
      ['path', { d: 'M7 22a5 5 0 0 1-2-3.994' }],
      ['circle', { cx: '5', cy: '16', r: '2' }],
    ],
  },
  polyLasso: {
    lucide: 'lasso-select',
    nodes: [
      ['path', { d: 'M7 22a5 5 0 0 1-2-4' }],
      ['path', { d: 'M7 16.93c.96.43 1.96.74 2.99.91' }],
      ['path', { d: 'M3.34 14A6.8 6.8 0 0 1 2 10c0-4.42 4.48-8 10-8s10 3.58 10 8a7.19 7.19 0 0 1-.33 2' }],
      ['path', { d: 'M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z' }],
      [
        'path',
        {
          d: 'M14.33 22h-.09a.35.35 0 0 1-.24-.32v-10a.34.34 0 0 1 .33-.34c.08 0 .15.03.21.08l7.34 6a.33.33 0 0 1-.21.59h-4.49l-2.57 3.85a.35.35 0 0 1-.28.14z',
        },
      ],
    ],
  },
  magicWand: {
    lucide: 'wand-sparkles',
    nodes: [
      [
        'path',
        {
          d: 'm21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72',
        },
      ],
      ['path', { d: 'm14 7 3 3' }],
      ['path', { d: 'M5 6v4' }],
      ['path', { d: 'M19 14v4' }],
      ['path', { d: 'M10 2v2' }],
      ['path', { d: 'M7 8H3' }],
      ['path', { d: 'M21 16h-4' }],
      ['path', { d: 'M11 3H9' }],
    ],
  },
  objectSelect: {
    lucide: 'scan-search',
    nodes: [
      ['path', { d: 'M3 7V5a2 2 0 0 1 2-2h2' }],
      ['path', { d: 'M17 3h2a2 2 0 0 1 2 2v2' }],
      ['path', { d: 'M21 17v2a2 2 0 0 1-2 2h-2' }],
      ['path', { d: 'M7 21H5a2 2 0 0 1-2-2v-2' }],
      ['circle', { cx: '12', cy: '12', r: '3' }],
      ['path', { d: 'm16 16-1.9-1.9' }],
    ],
  },
  quickSelect: {
    lucide: 'square-dashed-mouse-pointer',
    nodes: [
      [
        'path',
        {
          d: 'M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z',
        },
      ],
      ['path', { d: 'M5 3a2 2 0 0 0-2 2' }],
      ['path', { d: 'M19 3a2 2 0 0 1 2 2' }],
      ['path', { d: 'M5 21a2 2 0 0 1-2-2' }],
      ['path', { d: 'M9 3h1' }],
      ['path', { d: 'M9 21h2' }],
      ['path', { d: 'M14 3h1' }],
      ['path', { d: 'M3 9v1' }],
      ['path', { d: 'M21 9v2' }],
      ['path', { d: 'M3 14v1' }],
    ],
  },
  brush: {
    lucide: 'paintbrush',
    nodes: [
      ['path', { d: 'm14.622 17.897-10.68-2.913' }],
      [
        'path',
        {
          d: 'M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z',
        },
      ],
      [
        'path',
        {
          d: 'M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15',
        },
      ],
    ],
  },
  colorReplace: {
    lucide: 'replace',
    nodes: [
      ['path', { d: 'M14 4a1 1 0 0 1 1-1' }],
      ['path', { d: 'M15 10a1 1 0 0 1-1-1' }],
      ['path', { d: 'M21 4a1 1 0 0 0-1-1' }],
      ['path', { d: 'M21 9a1 1 0 0 1-1 1' }],
      ['path', { d: 'm3 7 3 3 3-3' }],
      ['path', { d: 'M6 10V5a2 2 0 0 1 2-2h2' }],
      ['rect', { x: '3', y: '14', width: '7', height: '7', rx: '1' }],
    ],
  },
  eraser: {
    lucide: 'eraser',
    nodes: [
      [
        'path',
        {
          d: 'M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21',
        },
      ],
      ['path', { d: 'm5.082 11.09 8.828 8.828' }],
    ],
  },
  backgroundEraser: {
    lucide: 'brush-cleaning',
    nodes: [
      ['path', { d: 'm16 22-1-4' }],
      [
        'path',
        {
          d: 'M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1',
        },
      ],
      ['path', { d: 'M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z' }],
      ['path', { d: 'm8 22 1-4' }],
    ],
  },
  floodEraser: {
    lucide: 'droplets',
    nodes: [
      [
        'path',
        {
          d: 'M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z',
        },
      ],
      [
        'path',
        {
          d: 'M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97',
        },
      ],
    ],
  },
  fill: {
    lucide: 'paint-bucket',
    nodes: [
      ['path', { d: 'M11 7 6 2' }],
      ['path', { d: 'M18.992 12H2.041' }],
      [
        'path',
        {
          d: 'M21.145 18.38A3.34 3.34 0 0 1 20 16.5a3.3 3.3 0 0 1-1.145 1.88c-.575.46-.855 1.02-.855 1.595A2 2 0 0 0 20 22a2 2 0 0 0 2-2.025c0-.58-.285-1.13-.855-1.595',
        },
      ],
      [
        'path',
        {
          d: 'm8.5 4.5 2.148-2.148a1.205 1.205 0 0 1 1.704 0l7.296 7.296a1.205 1.205 0 0 1 0 1.704l-7.592 7.592a3.615 3.615 0 0 1-5.112 0l-3.888-3.888a3.615 3.615 0 0 1 0-5.112L5.67 7.33',
        },
      ],
    ],
  },
  pixelGradient: {
    lucide: 'blend',
    nodes: [
      ['circle', { cx: '15', cy: '9', r: '7' }],
      ['circle', { cx: '9', cy: '15', r: '7' }],
    ],
  },
  magicEraser: {
    lucide: 'sparkles',
    nodes: [
      [
        'path',
        {
          d: 'M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z',
        },
      ],
      ['path', { d: 'M20 2v4' }],
      ['path', { d: 'M22 4h-4' }],
      ['circle', { cx: '4', cy: '20', r: '2' }],
    ],
  },
  heal: {
    lucide: 'bandage',
    nodes: [
      ['path', { d: 'M10 10.01h.01' }],
      ['path', { d: 'M10 14.01h.01' }],
      ['path', { d: 'M14 10.01h.01' }],
      ['path', { d: 'M14 14.01h.01' }],
      ['path', { d: 'M18 6v12' }],
      ['path', { d: 'M6 6v12' }],
      ['rect', { x: '2', y: '6', width: '20', height: '12', rx: '2' }],
    ],
  },
  patch: {
    lucide: 'copy',
    nodes: [
      ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2' }],
      ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }],
    ],
  },
  blemish: {
    lucide: 'circle-dot-dashed',
    nodes: [
      ['path', { d: 'M10.1 2.18a9.93 9.93 0 0 1 3.8 0' }],
      ['path', { d: 'M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7' }],
      ['path', { d: 'M21.82 10.1a9.93 9.93 0 0 1 0 3.8' }],
      ['path', { d: 'M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69' }],
      ['path', { d: 'M13.9 21.82a9.94 9.94 0 0 1-3.8 0' }],
      ['path', { d: 'M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7' }],
      ['path', { d: 'M2.18 13.9a9.93 9.93 0 0 1 0-3.8' }],
      ['path', { d: 'M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69' }],
      ['circle', { cx: '12', cy: '12', r: '1' }],
    ],
  },
  redEye: {
    lucide: 'eye',
    nodes: [
      [
        'path',
        {
          d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0',
        },
      ],
      ['circle', { cx: '12', cy: '12', r: '3' }],
    ],
  },
  clone: {
    lucide: 'stamp',
    nodes: [
      ['path', { d: 'M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13' }],
      [
        'path',
        { d: 'M20 15.5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1z' },
      ],
      ['path', { d: 'M5 22h14' }],
    ],
  },
  dodge: {
    lucide: 'sun',
    nodes: [
      ['circle', { cx: '12', cy: '12', r: '4' }],
      ['path', { d: 'M12 2v2' }],
      ['path', { d: 'M12 20v2' }],
      ['path', { d: 'm4.93 4.93 1.41 1.41' }],
      ['path', { d: 'm17.66 17.66 1.41 1.41' }],
      ['path', { d: 'M2 12h2' }],
      ['path', { d: 'M20 12h2' }],
      ['path', { d: 'm6.34 17.66-1.41 1.41' }],
      ['path', { d: 'm19.07 4.93-1.41 1.41' }],
    ],
  },
  burn: {
    lucide: 'flame',
    nodes: [
      [
        'path',
        { d: 'M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4' },
      ],
    ],
  },
  sponge: {
    lucide: 'cloud-fog',
    nodes: [
      ['path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242' }],
      ['path', { d: 'M16 17H7' }],
      ['path', { d: 'M17 21H9' }],
    ],
  },
  mixer: {
    lucide: 'blend',
    nodes: [
      ['circle', { cx: 9, cy: 9, r: 7 }],
      ['circle', { cx: 15, cy: 15, r: 7 }],
    ],
  },
  blurBrush: {
    lucide: 'droplet',
    nodes: [
      [
        'path',
        {
          d: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z',
        },
      ],
    ],
  },
  sharpenBrush: {
    lucide: 'diamond',
    nodes: [
      [
        'path',
        {
          d: 'M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z',
        },
      ],
    ],
  },
  smudge: {
    lucide: 'fingerprint-pattern',
    nodes: [
      ['path', { d: 'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4' }],
      ['path', { d: 'M14 13.12c0 2.38 0 6.38-1 8.88' }],
      ['path', { d: 'M17.29 21.02c.12-.6.43-2.3.5-3.02' }],
      ['path', { d: 'M2 12a10 10 0 0 1 18-6' }],
      ['path', { d: 'M2 16h.01' }],
      ['path', { d: 'M21.8 16c.2-2 .131-5.354 0-6' }],
      ['path', { d: 'M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2' }],
      ['path', { d: 'M8.65 22c.21-.66.45-1.32.57-2' }],
      ['path', { d: 'M9 6.8a6 6 0 0 1 9 5.2v2' }],
    ],
  },
  liquify: {
    lucide: 'waves-horizontal',
    nodes: [
      ['path', { d: 'M2 12q2.5 2 5 0t5 0 5 0 5 0' }],
      ['path', { d: 'M2 19q2.5 2 5 0t5 0 5 0 5 0' }],
      ['path', { d: 'M2 5q2.5 2 5 0t5 0 5 0 5 0' }],
    ],
  },
  tabDraw: {
    lucide: 'pen-tool',
    nodes: [
      [
        'path',
        {
          d: 'm18 13-.654-4.736a4 4 0 00-2.756-3.266l-9.163-2.9a2 2 0 00-2.017.493l-.82.819a2 2 0 00-.492 2.017l2.9 9.163a4 4 0 003.266 2.756L13 18',
        },
      ],
      [
        'path',
        {
          d: 'M18.648 12.352a1.205 1.205 0 011.704 0l1.296 1.296a1.205 1.205 0 010 1.704l-6.296 6.296a1.205 1.205 0 01-1.704 0l-1.296-1.296a1.205 1.205 0 010-1.704z',
        },
      ],
      ['path', { d: 'm3 3 6.586 6.586' }],
      ['circle', { cx: '11', cy: '11', r: '2' }],
    ],
  },
  tabPhoto: {
    lucide: 'image',
    nodes: [
      ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2', ry: '2' }],
      ['circle', { cx: '9', cy: '9', r: '2' }],
      ['path', { d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' }],
    ],
  },
  tabLayout: {
    lucide: 'layout-template',
    nodes: [
      ['rect', { width: '18', height: '7', x: '3', y: '3', rx: '1' }],
      ['rect', { width: '9', height: '7', x: '3', y: '14', rx: '1' }],
      ['rect', { width: '5', height: '7', x: '16', y: '14', rx: '1' }],
    ],
  },
  tabExport: {
    lucide: 'upload',
    nodes: [
      ['path', { d: 'M12 3v12' }],
      ['path', { d: 'm17 8-5-5-5 5' }],
      ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ],
  },
};
