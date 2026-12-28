import { setSettings, ui } from './store';

/*
 * Nouveautés de chaque version, affichées une fois après une mise à jour (et dans Aide > Nouveautés).
 * Ajouter une entrée en tête à chaque version publiée : trois à six lignes, simples, sans jargon.
 */

export interface ReleaseNotes {
  version: string;
  fr: string[];
  en: string[];
}

export const RELEASES: ReleaseNotes[] = [
  {
    version: '1.15.0',
    fr: [
      'Renommer un projet directement dans son onglet.',
      'Ouvrir les fichiers .psd (Photoshop) avec Poulpe Design, d’un double-clic.',
    ],
    en: [
      'Rename a project right in its tab.',
      'Open .psd (Photoshop) files with Poulpe Design by double-clicking them.',
    ],
  },
  {
    version: '1.14.0',
    fr: [
      'Création de pinceau avancée : pointe, angle, peinture, variations et stylet, avec une zone d’essai.',
      'Pression du stylet et tablettes graphiques.',
      'Quatre nouvelles langues : espagnol, allemand, italien et portugais (dans Préférences).',
      'Filtres artistiques et affinage de la sélection plus rapides grâce à Rust.',
      'Barre d’options : elle s’estompe quand elle déborde et les listes ne coupent plus le texte.',
    ],
    en: [
      'Advanced brush creation: tip, angle, painting, variations and stylus, with a test area.',
      'Pen pressure and graphics tablets.',
      'Four new languages: Spanish, German, Italian and Portuguese (in Preferences).',
      'Artistic filters and selection refinement are faster thanks to Rust.',
      'Options bar: it fades when it overflows and lists no longer cut the text.',
    ],
  },
  {
    version: '1.13.0',
    fr: [
      'Pinceau mélangeur : il peint la couleur principale et la mélange au calque.',
      'Nouveaux outils : Compteur, Cote (longueur écrite sur le trait) et Note (commentaires gardés dans le fichier, jamais exportés).',
      'Grille de perspective avec points de fuite et horizon.',
      'Colonne d’outils à gauche par défaut, comme Photoshop et Affinity, avec leurs touches Tab, X et D.',
      'Fichiers récents sur l’écran d’accueil et dans Fichier (appli de bureau).',
      'Flou de mouvement et flou radial environ 9 fois plus rapides.',
    ],
    en: [
      'Mixer brush: it paints the main colour and blends it into the layer.',
      'New tools: Counter, Dimension (length written on the line) and Note (comments kept in the file, never exported).',
      'Perspective grid with vanishing points and horizon.',
      'Tool column on the left by default, like Photoshop and Affinity, with their Tab, X and D keys.',
      'Recent files on the start screen and in File (desktop app).',
      'Motion blur and radial blur about 9 times faster.',
    ],
  },
  {
    version: '1.12.1',
    fr: ['Appli de bureau : la souris ne se décale plus à 100 % de zoom.'],
    en: ['Desktop app: the mouse no longer drifts at 100% zoom.'],
  },
  {
    version: '1.12.0',
    fr: [
      'Galerie de filtres (10 filtres artistiques), déformation d’enveloppe et répétition en grille, cercle ou miroir.',
      'Styles de calque : contour, superpositions de couleur et de dégradé, satin.',
      'Variables de couleur avec modes, et ligne de commande pour exporter par lots.',
      'Rotation de la vue, Échantillonneur de couleur et Règle, sélection d’une ligne ou colonne de pixels.',
      'Barre d’actions rapides sous la sélection ; Ctrl+Z marche aussi quand une case est active ; curseurs plus précis.',
    ],
    en: [
      'Filter gallery (10 artistic filters), envelope warp and repeat in grid, circle or mirror.',
      'Layer styles: stroke, colour and gradient overlays, satin.',
      'Colour variables with modes, and a command line for batch export.',
      'View rotation, Colour sampler and Ruler, pixel row or column selection.',
      'Quick actions bar under the selection; Ctrl+Z also works when a field is active; more accurate cursors.',
    ],
  },
  {
    version: '1.11.0',
    fr: [
      'Intelligence artificielle sur votre ordinateur : sélection d’objet d’un clic, agrandir l’image, flou d’objectif par profondeur.',
      'Mise à l’échelle d’après le contenu (Édition) et réduction du bruit.',
      'Développer, panorama et recherche des coutures plus rapides grâce à Rust.',
      'Petits écrans : plus de débordement, la Bibliothèque se range seule.',
      'Photo ouverte : filtres et réglages actifs tout de suite, et indicateurs sur la pipette, les ciseaux et le remplissage.',
    ],
    en: [
      'On-device AI: one-click object selection, upscale, depth-based lens blur.',
      'Content-aware scale (Edit) and noise reduction.',
      'Develop, panorama and seam search are faster thanks to Rust.',
      'Small screens: no more overflow, the Library tucks itself away.',
      'Opened photo: filters and adjustments active right away, plus hints on the eyedropper, scissors and fill.',
    ],
  },
  {
    version: '1.10.0',
    fr: [
      'Onglet Développer façon Lightroom : réglages de la photo au même endroit.',
      '119 pinceaux libres (CC0) installables en un clic.',
      'Nouvelles icônes pour les outils et les espaces de travail.',
      'Panorama cylindrique pour les vues très larges (jusqu’à 360°).',
    ],
    en: [
      'Lightroom-style Develop tab: photo adjustments in one place.',
      '119 free brushes (CC0), installable in one click.',
      'New icons for tools and workspaces.',
      'Cylindrical panorama for very wide views (up to 360°).',
    ],
  },
  {
    version: '1.9.1',
    fr: [
      'Les photos HEIC (iPhone) s’ouvrent maintenant.',
      'Transparence (touche Y) aussi en Persona Photo : fondu d’un calque photo vers le transparent.',
      'Panorama avec correction de perspective.',
    ],
    en: [
      'HEIC photos (iPhone) now open.',
      'Transparency (Y key) also in Photo Persona: fade a photo layer to transparent.',
      'Panorama with perspective correction.',
    ],
  },
  {
    version: '1.9.0',
    fr: [
      'Fusion d’expositions (HDR) et mise au point, 3 à 6 fois plus rapides grâce à Rust.',
      'Panorama : assemblez des photos qui se recouvrent.',
      'Animation simple et export GIF animé.',
      'Panneau de droite en 3 compartiments et un petit + pour ajouter un calque.',
      'Texte déformé : forme Drapeau.',
    ],
    en: [
      'Exposure merge (HDR) and focus stacking, 3 to 6 times faster thanks to Rust.',
      'Panorama: stitch overlapping photos.',
      'Simple animation and animated GIF export.',
      'Right panel in 3 sections and a small + to add a layer.',
      'Warped text: Flag shape.',
    ],
  },
  {
    version: '1.8.0',
    fr: [
      'Visite guidée de 2 minutes et aide « Je viens de Photoshop / Illustrator » (touches comparées).',
      'Variantes de calques : enregistrez et rappelez visibilité, opacité et position.',
      'Outils Dégradé de formes et Filet de dégradé ; Fluidité avec masque de gel.',
      'Texte déformé en cercle et en montée ; grille isométrique.',
      'Plus rapide : correcteur, gomme magique et vectorisation en Rust, démarrage plus léger.',
    ],
    en: [
      '2-minute guided tour and a “Coming from Photoshop / Illustrator” help tab (keys compared).',
      'Layer comps: save and recall visibility, opacity and position.',
      'Shape blend and Gradient mesh tools; Liquify with a freeze mask.',
      'Warped text in circle and rise; isometric grid.',
      'Faster: healing, magic eraser and vectorizing in Rust, lighter startup.',
    ],
  },
  {
    version: '1.7.0',
    fr: [
      'Ouvrir ou enregistrer en tapant un chemin de fichier (appli de bureau).',
      'Créer plusieurs calques de pixels d’un coup.',
      'La recherche Ctrl+K affiche la touche de chaque outil.',
      'Import PSD : plus de calques de réglage reconnus, et un avertissement pour ceux qui sont ignorés.',
      'Photothèque vide plus claire.',
    ],
    en: [
      'Open or save by typing a file path (desktop app).',
      'Create several pixel layers at once.',
      'Ctrl+K search shows the key of each tool.',
      'PSD import: more adjustment layers recognised, and a warning for the ones that are skipped.',
      'Clearer empty photo library.',
    ],
  },
  {
    version: '1.6.0',
    fr: [
      'Choix de police : recherche, filtres (avec ou sans empattement, écriture, gras…) et noms écrits dans leur police.',
      'Texte déformé : arc et vague.',
      'Photothèque : exportez vos photos avec taille, qualité et filigrane.',
      'Un champ de recherche (Ctrl+K) toujours visible dans la barre de titre.',
    ],
    en: [
      'Font picker: search, filters (serif, sans serif, script, bold…) and names shown in their own font.',
      'Warped text: arc and wave.',
      'Photo library: export your photos with size, quality and watermark.',
      'A search field (Ctrl+K) always visible in the title bar.',
    ],
  },
  {
    version: '1.5.1',
    fr: [
      'Cette fenêtre Nouveautés s’affiche après chaque mise à jour.',
      'Développement RAW : touche \\ pour comparer avant et après.',
      'Panneaux : onglets défilables à la molette.',
      'Raccourcis affichés en anglais quand l’app est en anglais.',
      'Le document de départ prend le nom de la langue choisie.',
    ],
    en: [
      'This What’s new window now appears after every update.',
      'RAW develop: press \\ to compare before and after.',
      'Panels: tabs scroll with the mouse wheel.',
      'Shortcuts shown in English when the app is in English.',
      'The starting document is named in the chosen language.',
    ],
  },
  {
    version: '1.5.0',
    fr: [
      'Photothèque : classez et retouchez vos photos RAW, style Lightroom.',
      'Onglets de documents : « + » pour travailler sur plusieurs projets à la fois.',
      'Recherche de commande (Ctrl+K) et infobulles avec raccourci.',
      'Préréglages de touches Affinity, Photoshop et Illustrator.',
      'Retouches locales en dégradé linéaire et radial.',
    ],
    en: [
      'Photo library: sort and edit RAW photos, Lightroom style.',
      'Document tabs: "+" to work on several projects at once.',
      'Command search (Ctrl+K) and tooltips with shortcuts.',
      'Key presets for Affinity, Photoshop and Illustrator.',
      'Local adjustments with linear and radial gradients.',
    ],
  },
  {
    version: '1.4.0',
    fr: [
      'Onglets en haut : Vectoriel, Pixel, Mise en page, Export.',
      'Photo : développement RAW, remplissage intelligent, déformation, filtres modifiables, objets liés.',
      'Panneau Couches, instantanés, motifs de hachures.',
      'Couleurs dans la barre du haut, listes et menus plus modernes.',
      'Texte des PDF conservé à l’ouverture.',
    ],
    en: [
      'Tabs at the top: Vector, Pixel, Layout, Export.',
      'Photo: RAW development, content-aware fill, mesh warp, editable filters, linked objects.',
      'Channels panel, snapshots, hatch patterns.',
      'Colors in the top bar, more modern lists and menus.',
      'PDF text is kept when opening.',
    ],
  },
  {
    version: '1.3.2',
    fr: [
      'Menu Fenêtre : afficher ou cacher chaque panneau.',
      'Panneaux déplaçables librement, comme dans Photoshop et Affinity.',
      'Connexion à des IA en ligne ou locales.',
    ],
    en: [
      'Window menu: show or hide each panel.',
      'Panels can be moved freely, like in Photoshop and Affinity.',
      'Connect online or local AI.',
    ],
  },
];

/** Ouvre la fenêtre des nouveautés (menu Aide ou après une mise à jour). */
export function openWhatsNew(): void {
  ui.set({ whatsNewOpen: true });
}

/**
 * Au lancement : si la version a changé depuis la dernière fois, affiche les nouveautés une fois.
 * Au tout premier lancement, on retient simplement la version.
 */
export function startWhatsNew(): void {
  const seen = ui.get().settings.lastSeenVersion;
  if (seen === __APP_VERSION__) return;
  setSettings({ lastSeenVersion: __APP_VERSION__ });
  // Tout premier lancement : la visite guidée (pas dans un navigateur piloté par les tests).
  if (seen === null && ui.get().settings.showWelcome && !navigator.webdriver)
    setTimeout(() => ui.set({ tourOpen: true }), 1200);
  if (seen !== null && RELEASES.some((r) => r.version === __APP_VERSION__)) setTimeout(openWhatsNew, 2500);
}
