export type TrackLength = '146' | '154' | '165';

export type CoverageKit = 'full_tunnel' | 'front_body' | 'pro_mountain';

export type VinylSubstrate = 'mirror_chrome' | 'brushed_chrome' | 'holo_chrome' | 'stealth_matte';

export type OverlaminateFinish = 'matte_laminate' | 'gloss_laminate' | 'satin_laminate';

export type MountainStyle = 'mt_tallac' | 'desolation' | 'emerald_bay';

export type SledCameraAngle = 'left_profile' | 'right_profile' | 'top_hood';

export type StudioTab = 'sled' | 'sheet' | 'specs' | 'guide';

export type PanelZone =
  | 'Front / Hood'
  | 'Side Panels'
  | 'Console & Tank'
  | 'Tunnel & Rear'
  | 'Suspension & Accents';

export interface WrapConfig {
  trackLength: TrackLength;
  coverageKit: CoverageKit;
  substrate: VinylSubstrate;
  overlaminate: OverlaminateFinish;
  matteBaseColor: string;
  secondaryDarkColor: string;
  neonAccentColor: string;
  chromeHighlightTint: string;
  mountainStyle: MountainStyle;
  showTahoeTopo: boolean;
  topoOpacity: number; // 0.15 - 1.0
  chromeKnockoutRatio: number; // 0.15 - 0.85 (how much mirror chrome shows through)
  showCoordinates: boolean;
  riderNumber: string;
  customBadgeText: string;
  lightAngle: number; // 0 - 360 degrees for live chrome specular reflection
}

export interface Point2D {
  x: number;
  y: number;
}

export interface VectorPolygon {
  points: Point2D[];
  layer: 'chrome' | 'matte_base' | 'matte_facet' | 'neon' | 'chrome_knockout';
  fillOverride?: string;
  strokeLayer?: 'neon' | 'chrome' | 'matte_base';
  strokeWidthMm?: number;
  opacity?: number;
}

export interface VectorPolyline {
  points: Point2D[];
  layer: 'neon' | 'topo' | 'chrome';
  strokeWidthMm: number;
  opacity?: number;
  closed?: boolean;
}

export interface VectorTextItem {
  text: string;
  x: number;
  y: number;
  fontSizeMm: number;
  layer: 'neon' | 'chrome' | 'matte_base';
  rotationDeg?: number;
  anchor?: 'start' | 'middle' | 'end';
  letterSpacingMm?: number;
  weight?: 'bold' | 'regular';
  italic?: boolean;
}

export interface PanelArtwork {
  polygons: VectorPolygon[];
  polylines: VectorPolyline[];
  texts: VectorTextItem[];
}

export interface Gen4PanelSpec {
  id: string;
  code: string;
  name: string;
  zone: PanelZone;
  kitTier: 'core' | 'tunnel' | 'pro';
  widthMm: number;
  heightMm: number;
  sheetX: number; // mm from left of 54" (1370mm) media roll
  sheetY: number; // mm from top of media roll
  mirrorOf?: string;
  /** Closed outer die-cut contour in local mm coordinates */
  outline: Point2D[];
  /** Interior vent/headlight/latch cutouts in local mm coordinates */
  cutouts?: Point2D[][];
  notes: string;
}

export interface ExportOptions {
  format: 'svg' | 'eps';
  scope: 'master' | string; // 'master' or panel id
  includeCutContour: boolean;
  includeBleed2mm: boolean;
  includeRegistrationMarks: boolean;
  chromeAsKnockoutWhite: boolean; // For printers printing white ink underbase / chrome knockout
  includeMetadataLegend: boolean;
}

export interface WrapPreset {
  id: string;
  name: string;
  subtitle: string;
  config: Partial<WrapConfig>;
}
