// Focus · Concept C "Solve" design tokens. Generated from the design canvas; keep in sync with tokens.json.
// Three colour options. Pick one as the default and expose the others as user themes if you want.

export type ThemeName = 'lime' | 'aqua' | 'paper';

export interface Theme {
  /** Screen background */
  bg: string;
  /** Cards, inputs, sheets */
  surface: string;
  /** 1px borders and dividers on cards */
  border: string;
  /** Primary text; also selected-chip background */
  text: string;
  /** Secondary text */
  muted: string;
  /** Hints, placeholders, timestamps */
  faint: string;
  /** Done state, primary buttons, progress */
  accent: string;
  /** Text/icons on accent */
  accentInk: string;
  /** Pressed accent */
  accentHover: string;
  /** Reminders, overdue, active alert chip */
  alert: string;
  /** Text on alert */
  alertInk: string;
  /** Blocker tag text, overdue text */
  alertSoft: string;
  /** Parts and solutions */
  part: string;
  /** Solution body text in action screen */
  partSoft: string;
  /** Solution callout background */
  partBg: string;
  /** Open part orb in 3D graph */
  partOrb: string;
  /** Orb highlight for parts */
  partLight: string;
  /** Unselected chip text */
  chipInk: string;
  /** 3D graph labels */
  label: string;
  /** Dashed empty-state borders */
  dashed: string;
  /** Bottom bar divider */
  divider: string;
  /** Blocker comment background */
  blockBg: string;
  /** Blocker comment border */
  blockEdge: string;
  /** Open action node (no alert) */
  nodeOpen: string;
  /** Graph line to an open action */
  lineOpen: string;
  /** Orb shadow end of gradient */
  orbDark: string;
  /** Glow under solved graph nodes */
  accentGlow: string;
  /** Selected node ring */
  ring: string;
  /** Problem colours, by index */
  probs: string[];
}

export const themes: Record<ThemeName, Theme> = {
  "lime": {
    "bg": "#0F1012",
    "surface": "#1A1C21",
    "border": "#2A2D34",
    "text": "#F2F3F5",
    "muted": "#A3A8B3",
    "faint": "#7E8490",
    "accent": "#C6F432",
    "accentInk": "#1A2300",
    "accentHover": "#E3FF8A",
    "alert": "#FF7A59",
    "alertInk": "#1F0A04",
    "alertSoft": "#FF9C82",
    "part": "#B9A7FF",
    "partSoft": "#CFC6FF",
    "partBg": "#17151F",
    "partOrb": "#8B78F0",
    "partLight": "#F3F0FF",
    "chipInk": "#D9DCE2",
    "label": "#C9CDD5",
    "dashed": "#4A4F59",
    "divider": "#1F2126",
    "blockBg": "#2A1712",
    "blockEdge": "#5C2B1E",
    "nodeOpen": "#5A5F6B",
    "lineOpen": "#6B7080",
    "orbDark": "#0B0C0E",
    "accentGlow": "rgba(198,244,50,0.45)",
    "ring": "#FFFFFF",
    "probs": [
      "#B9A7FF",
      "#FF7A59",
      "#5ED6C3",
      "#7DB8FF",
      "#FFC857"
    ]
  },
  "aqua": {
    "bg": "#0A1020",
    "surface": "#121A2E",
    "border": "#24324F",
    "text": "#EEF3FF",
    "muted": "#A6B3CE",
    "faint": "#7D8BA8",
    "accent": "#4FE3D0",
    "accentInk": "#032A26",
    "accentHover": "#9AF3E8",
    "alert": "#FFB547",
    "alertInk": "#2A1A00",
    "alertSoft": "#FFD08A",
    "part": "#8FB4FF",
    "partSoft": "#C9DAFF",
    "partBg": "#121F3A",
    "partOrb": "#5E8DF0",
    "partLight": "#EAF1FF",
    "chipInk": "#D6DEEE",
    "label": "#C3CDE0",
    "dashed": "#3D4C6B",
    "divider": "#17213A",
    "blockBg": "#2A2010",
    "blockEdge": "#5C4415",
    "nodeOpen": "#56627C",
    "lineOpen": "#64718D",
    "orbDark": "#050810",
    "accentGlow": "rgba(79,227,208,0.45)",
    "ring": "#FFFFFF",
    "probs": [
      "#8FB4FF",
      "#FFB547",
      "#4FE3D0",
      "#C9A2FF",
      "#FF8FA3"
    ]
  },
  "paper": {
    "bg": "#F4F1EA",
    "surface": "#FFFFFF",
    "border": "#E0DBD0",
    "text": "#1C1B18",
    "muted": "#5C574E",
    "faint": "#8A8478",
    "accent": "#1F8A5B",
    "accentInk": "#FFFFFF",
    "accentHover": "#166B46",
    "alert": "#D9480F",
    "alertInk": "#FFFFFF",
    "alertSoft": "#B23A0A",
    "part": "#6A4FE0",
    "partSoft": "#3E2A9E",
    "partBg": "#EEEAFE",
    "partOrb": "#7C63F0",
    "partLight": "#EFEAFF",
    "chipInk": "#3A372F",
    "label": "#3A372F",
    "dashed": "#BDB6A6",
    "divider": "#E6E1D6",
    "blockBg": "#FDECE4",
    "blockEdge": "#F2B9A1",
    "nodeOpen": "#B5AFA2",
    "lineOpen": "#A39C8E",
    "orbDark": "#2A2620",
    "accentGlow": "rgba(31,138,91,0.35)",
    "ring": "#1C1B18",
    "probs": [
      "#6A4FE0",
      "#C2410C",
      "#0E7C70",
      "#2F6FDB",
      "#9A6312"
    ]
  }
};

export const themeMeta: Record<ThemeName, { label: string; mode: 'dark' | 'light' }> = {
  lime: { label: 'Lime graphite', mode: 'dark' },
  aqua: { label: 'Midnight aqua', mode: 'dark' },
  paper: { label: 'Paper light', mode: 'light' },
};

/** Sora, loaded with expo-font (@expo-google-fonts/sora). Sizes in dp. */
export const type = {
  family: { regular: 'Sora_400Regular', medium: 'Sora_500Medium', semibold: 'Sora_600SemiBold', bold: 'Sora_700Bold' },
  screenTitle: { size: 26, weight: 'bold', letterSpacing: -0.6 },   // Home "Solve"
  title: { size: 22, weight: 'bold', letterSpacing: -0.4 },         // Action title, Alerts
  problemTitle: { size: 18, weight: 'bold', letterSpacing: -0.3 },  // Problem header
  body: { size: 15, weight: 'semibold' },                           // Card titles, inputs
  bodySmall: { size: 14, weight: 'semibold' },                      // Action rows, comments
  meta: { size: 12, weight: 'regular' },                            // Sub-lines
  micro: { size: 11, weight: 'semibold' },                          // Graph labels, hints
  overline: { size: 12, weight: 'bold', letterSpacing: 0.6, uppercase: true }, // "SOLUTION FOR …"
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, screenX: 20, screenTop: 56, screenBottom: 30 } as const;
export const radius = { chip: 19, input: 14, card: 18, button: 16, pill: 999 } as const;
export const size = { touch: 44, button: 52, primaryButton: 56, checkbox: 24, graphHeight: 232, homeGraphHeight: 230 } as const;

/** Active theme. To switch: change this line, then copy app-icon/icon-<name>.png and
 *  adaptive-foreground-<name>.png into assets/ and set the adaptive icon backgroundColor in app.json. */
export const THEME: ThemeName = 'lime';
export const T = themes[THEME];
