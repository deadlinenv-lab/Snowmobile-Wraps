import {
  Gen4PanelSpec,
  PanelArtwork,
  Point2D,
  TrackLength,
  VectorPolygon,
  VectorPolyline,
  VectorTextItem,
  WrapConfig,
  WrapPreset,
} from '../types/wrap';

export const DEFAULT_WRAP_CONFIG: WrapConfig = {
  trackLength: '154',
  coverageKit: 'full_tunnel',
  substrate: 'mirror_chrome',
  overlaminate: 'matte_laminate',
  matteBaseColor: '#111418',
  secondaryDarkColor: '#1C222B',
  neonAccentColor: '#39FF14',
  chromeHighlightTint: '#D8E2EC',
  mountainStyle: 'mt_tallac',
  showTahoeTopo: true,
  topoOpacity: 0.65,
  chromeKnockoutRatio: 0.45,
  showCoordinates: true,
  riderNumber: '530',
  customBadgeText: 'TAHOE 6225 FT',
  lightAngle: 38,
};

export const WRAP_PRESETS: WrapPreset[] = [
  {
    id: 'tahoe_chrome_neon',
    name: 'Tahoe Chrome & Neon',
    subtitle: 'Matte Black · Neon Green · Mirror Chrome',
    config: {
      substrate: 'mirror_chrome',
      overlaminate: 'matte_laminate',
      matteBaseColor: '#111418',
      secondaryDarkColor: '#1C222B',
      neonAccentColor: '#39FF14',
      chromeHighlightTint: '#D8E2EC',
      mountainStyle: 'mt_tallac',
      showTahoeTopo: true,
      topoOpacity: 0.65,
      chromeKnockoutRatio: 0.45,
    },
  },
  {
    id: 'manta_stealth',
    name: 'Summit SP Manta',
    subtitle: 'Obsidian · Ski-Doo Manta Green · Brushed Chrome',
    config: {
      substrate: 'brushed_chrome',
      overlaminate: 'matte_laminate',
      matteBaseColor: '#0D0F12',
      secondaryDarkColor: '#19201B',
      neonAccentColor: '#84FF00',
      chromeHighlightTint: '#C7D3DF',
      mountainStyle: 'desolation',
      showTahoeTopo: true,
      topoOpacity: 0.55,
      chromeKnockoutRatio: 0.35,
    },
  },
  {
    id: 'emerald_bay_holo',
    name: 'Emerald Bay Chrome',
    subtitle: 'Deep Slate · Tahoe Emerald · Holo Chrome',
    config: {
      substrate: 'holo_chrome',
      overlaminate: 'gloss_laminate',
      matteBaseColor: '#12161C',
      secondaryDarkColor: '#1A2426',
      neonAccentColor: '#00F59B',
      chromeHighlightTint: '#DCEEF2',
      mountainStyle: 'emerald_bay',
      showTahoeTopo: true,
      topoOpacity: 0.8,
      chromeKnockoutRatio: 0.58,
    },
  },
  {
    id: 'backcountry_blackout',
    name: 'Sierra Blackout',
    subtitle: 'Stealth Matte · Electric Lime · Minimal Chrome',
    config: {
      substrate: 'stealth_matte',
      overlaminate: 'matte_laminate',
      matteBaseColor: '#0E1013',
      secondaryDarkColor: '#181C22',
      neonAccentColor: '#A3FF12',
      chromeHighlightTint: '#94A3B8',
      mountainStyle: 'mt_tallac',
      showTahoeTopo: true,
      topoOpacity: 0.45,
      chromeKnockoutRatio: 0.22,
    },
  },
];

export const MATTE_BASE_SWATCHES = [
  { name: 'Matte Black', hex: '#111418', secondary: '#1C222B' },
  { name: 'Obsidian Jet', hex: '#0A0C0E', secondary: '#171B20' },
  { name: 'Stealth Charcoal', hex: '#1B2028', secondary: '#28303B' },
  { name: 'Alpine Gunmetal', hex: '#232A34', secondary: '#313B49' },
];

export const NEON_ACCENT_SWATCHES = [
  { name: 'Arctic Neon Green', hex: '#39FF14' },
  { name: 'Ski-Doo Manta', hex: '#84FF00' },
  { name: 'Electric Lime', hex: '#B4FF00' },
  { name: 'Tahoe Emerald', hex: '#00F59B' },
  { name: 'Acid Volt', hex: '#CCFF00' },
];

export const TRACK_TUNNEL_LENGTH_MM: Record<TrackLength, number> = {
  '146': 1290,
  '154': 1410,
  '165': 1550,
};

/**
 * Helper to scale normalized [0..1, 0..1] template polygons to real millimeters.
 */
function scalePoly(pts: [number, number][], w: number, h: number): Point2D[] {
  return pts.map(([nx, ny]) => ({
    x: Number((nx * w).toFixed(2)),
    y: Number((ny * h).toFixed(2)),
  }));
}

/**
 * Helper to mirror polygon horizontally across width w.
 */
function mirrorPolyX(pts: Point2D[], w: number): Point2D[] {
  return pts.map((p) => ({
    x: Number((w - p.x).toFixed(2)),
    y: p.y,
  }));
}

/**
 * Computes outward normal offset for a closed polygon (used for +2mm Victory Templates bleed).
 */
export function offsetPolygon(pts: Point2D[], offsetMm: number): Point2D[] {
  const n = pts.length;
  if (n < 3) return pts;

  // Compute signed area to determine winding order
  let area = 0;
  for (let i = 0; i < n; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    area += p1.x * p2.y - p2.x * p1.y;
  }
  const sign = area >= 0 ? 1 : -1;

  const result: Point2D[] = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const e1x = curr.x - prev.x;
    const e1y = curr.y - prev.y;
    const l1 = Math.hypot(e1x, e1y) || 1;
    // Outward normal for CW/CCW
    const n1x = (sign * e1y) / l1;
    const n1y = (-sign * e1x) / l1;

    const e2x = next.x - curr.x;
    const e2y = next.y - curr.y;
    const l2 = Math.hypot(e2x, e2y) || 1;
    const n2x = (sign * e2y) / l2;
    const n2y = (-sign * e2x) / l2;

    let bx = n1x + n2x;
    let by = n1y + n2y;
    const bl = Math.hypot(bx, by);
    if (bl < 0.001) {
      result.push({
        x: Number((curr.x + n1x * offsetMm).toFixed(2)),
        y: Number((curr.y + n1y * offsetMm).toFixed(2)),
      });
    } else {
      bx /= bl;
      by /= bl;
      const dot = Math.max(0.4, bx * n1x + by * n1y);
      const miter = Math.min(offsetMm / dot, offsetMm * 2.2);
      result.push({
        x: Number((curr.x + bx * miter).toFixed(2)),
        y: Number((curr.y + by * miter).toFixed(2)),
      });
    }
  }
  return result;
}

/**
 * Generates an SVG rounded-corner path string from polygon points (Victory Templates uses 3mm rounded plotter corners).
 */
export function pointsToRoundedSvgPath(pts: Point2D[], cornerRadiusMm = 3): string {
  const n = pts.length;
  if (n < 3) return '';
  const cmds: string[] = [];

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const len1 = Math.hypot(v1x, v1y) || 1;

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y) || 1;

    const r = Math.min(cornerRadiusMm, len1 * 0.35, len2 * 0.35);

    const pStart = {
      x: curr.x + (v1x / len1) * r,
      y: curr.y + (v1y / len1) * r,
    };
    const pEnd = {
      x: curr.x + (v2x / len2) * r,
      y: curr.y + (v2y / len2) * r,
    };

    if (i === 0) {
      cmds.push(`M ${pStart.x.toFixed(2)} ${pStart.y.toFixed(2)}`);
    } else {
      cmds.push(`L ${pStart.x.toFixed(2)} ${pStart.y.toFixed(2)}`);
    }
    cmds.push(`Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)} ${pEnd.x.toFixed(2)} ${pEnd.y.toFixed(2)}`);
  }

  cmds.push('Z');
  return cmds.join(' ');
}

export function pointsToSvgPolygon(pts: Point2D[]): string {
  return pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
}

/**
 * Returns the complete Victory Templates 2017 Ski-Doo Summit SP REV Gen4 (Narrow Mountain Chassis) panel set.
 * Arranged on a standard 54" (1370mm) commercial print-and-cut vinyl roll.
 */
export function getGen4Panels(trackLength: TrackLength): Gen4PanelSpec[] {
  const tunnelLen = TRACK_TUNNEL_LENGTH_MM[trackLength];

  // Upper side panel (Cheek) — iconic Gen4 sharp angular fairing
  const sideUpperW = 760;
  const sideUpperH = 385;
  const sideUpperLeftOutline = scalePoly(
    [
      [0.04, 0.42],
      [0.14, 0.14],
      [0.38, 0.04],
      [0.72, 0.08],
      [0.95, 0.22],
      [0.98, 0.48],
      [0.89, 0.78],
      [0.72, 0.94],
      [0.36, 0.96],
      [0.12, 0.82],
      [0.03, 0.62],
    ],
    sideUpperW,
    sideUpperH
  );
  const sideUpperLeftCutouts: Point2D[][] = [
    // Gen4 forward triangular intake louver cutout
    scalePoly(
      [
        [0.18, 0.34],
        [0.34, 0.22],
        [0.37, 0.38],
        [0.21, 0.47],
      ],
      sideUpperW,
      sideUpperH
    ),
    // Secondary heat-extraction vent slot
    scalePoly(
      [
        [0.54, 0.56],
        [0.69, 0.52],
        [0.67, 0.64],
        [0.52, 0.67],
      ],
      sideUpperW,
      sideUpperH
    ),
  ];

  // Lower chin / belly fairing
  const sideLowerW = 540;
  const sideLowerH = 195;
  const sideLowerLeftOutline = scalePoly(
    [
      [0.03, 0.32],
      [0.24, 0.06],
      [0.78, 0.12],
      [0.97, 0.42],
      [0.88, 0.88],
      [0.44, 0.96],
      [0.12, 0.84],
    ],
    sideLowerW,
    sideLowerH
  );

  // Hood / Nose Cone Center (Symmetrical)
  const hoodW = 540;
  const hoodH = 510;
  const hoodOutline = scalePoly(
    [
      [0.5, 0.03],
      [0.78, 0.12],
      [0.95, 0.36],
      [0.92, 0.72],
      [0.74, 0.96],
      [0.26, 0.96],
      [0.08, 0.72],
      [0.05, 0.36],
      [0.22, 0.12],
    ],
    hoodW,
    hoodH
  );
  const hoodCutouts: Point2D[][] = [
    // Left Gen4 angular twin headlight opening
    scalePoly(
      [
        [0.14, 0.46],
        [0.41, 0.52],
        [0.37, 0.68],
        [0.16, 0.63],
      ],
      hoodW,
      hoodH
    ),
    // Right Gen4 angular twin headlight opening
    scalePoly(
      [
        [0.86, 0.46],
        [0.59, 0.52],
        [0.63, 0.68],
        [0.84, 0.63],
      ],
      hoodW,
      hoodH
    ),
    // Upper center hood intake grill
    scalePoly(
      [
        [0.4, 0.18],
        [0.6, 0.18],
        [0.57, 0.3],
        [0.43, 0.3],
      ],
      hoodW,
      hoodH
    ),
  ];

  // Front Nose / Bumper Shroud
  const noseW = 420;
  const noseH = 185;
  const noseOutline = scalePoly(
    [
      [0.5, 0.06],
      [0.86, 0.24],
      [0.96, 0.68],
      [0.76, 0.94],
      [0.24, 0.94],
      [0.04, 0.68],
      [0.14, 0.24],
    ],
    noseW,
    noseH
  );

  // Console / Gas Tank Shroud
  const consoleW = 350;
  const consoleH = 440;
  const consoleOutline = scalePoly(
    [
      [0.32, 0.04],
      [0.68, 0.04],
      [0.86, 0.28],
      [0.94, 0.66],
      [0.78, 0.96],
      [0.22, 0.96],
      [0.06, 0.66],
      [0.14, 0.28],
    ],
    consoleW,
    consoleH
  );
  const consoleCutouts: Point2D[][] = [
    // Fuel cap opening
    scalePoly(
      [
        [0.42, 0.46],
        [0.58, 0.46],
        [0.62, 0.56],
        [0.58, 0.66],
        [0.42, 0.66],
        [0.38, 0.56],
      ],
      consoleW,
      consoleH
    ),
  ];

  // Tunnel Side Panel (Scaled to 146" / 154" / 165")
  const tunnelSideW = Math.min(tunnelLen, 1280); // display width in sheet fits 54" roll (1370mm) cleanly
  const tunnelSideH = 164;
  const tunnelLeftOutline = scalePoly(
    [
      [0.01, 0.12],
      [0.92, 0.06],
      [0.99, 0.26],
      [0.97, 0.88],
      [0.84, 0.95],
      [0.08, 0.95],
      [0.01, 0.72],
    ],
    tunnelSideW,
    tunnelSideH
  );

  // Tunnel Top Rear Deck
  const tunnelTopW = 385;
  const tunnelTopH = 540;
  const tunnelTopOutline = scalePoly(
    [
      [0.1, 0.04],
      [0.9, 0.04],
      [0.95, 0.86],
      [0.82, 0.96],
      [0.18, 0.96],
      [0.05, 0.86],
    ],
    tunnelTopW,
    tunnelTopH
  );

  // Suspension A-Arm Wrap Pieces (Pro Mountain Kit)
  const aArmW = 360;
  const aArmH = 74;
  const aArmOutline = scalePoly(
    [
      [0.03, 0.26],
      [0.92, 0.1],
      [0.98, 0.48],
      [0.92, 0.9],
      [0.03, 0.74],
    ],
    aArmW,
    aArmH
  );

  // Low Windshield / Gauge Deflector
  const shieldW = 360;
  const shieldH = 150;
  const shieldOutline = scalePoly(
    [
      [0.5, 0.06],
      [0.86, 0.28],
      [0.96, 0.86],
      [0.64, 0.94],
      [0.36, 0.94],
      [0.04, 0.86],
      [0.14, 0.28],
    ],
    shieldW,
    shieldH
  );

  // Handguard Inserts
  const guardW = 195;
  const guardH = 98;
  const guardOutline = scalePoly(
    [
      [0.06, 0.24],
      [0.72, 0.08],
      [0.96, 0.42],
      [0.88, 0.92],
      [0.14, 0.86],
    ],
    guardW,
    guardH
  );

  return [
    {
      id: 'side_upper_left',
      code: 'G4-SP-L1',
      name: 'Left Upper Side Panel (Clutch Cheek)',
      zone: 'Side Panels',
      kitTier: 'core',
      widthMm: sideUpperW,
      heightMm: sideUpperH,
      sheetX: 35,
      sheetY: 45,
      outline: sideUpperLeftOutline,
      cutouts: sideUpperLeftCutouts,
      notes: 'Primary Gen4 narrow clutch-side cheek with forward intake & heat-vent cutouts',
    },
    {
      id: 'side_upper_right',
      code: 'G4-SP-R1',
      name: 'Right Upper Side Panel (Exhaust Cheek)',
      zone: 'Side Panels',
      kitTier: 'core',
      widthMm: sideUpperW,
      heightMm: sideUpperH,
      sheetX: 35,
      sheetY: 455,
      mirrorOf: 'side_upper_left',
      outline: mirrorPolyX(sideUpperLeftOutline, sideUpperW),
      cutouts: sideUpperLeftCutouts.map((c) => mirrorPolyX(c, sideUpperW)),
      notes: 'Mirrored Gen4 exhaust-side cheek panel with thermal relief clearance',
    },
    {
      id: 'hood_center',
      code: 'G4-HD-01',
      name: 'Hood & Twin Headlight Surround',
      zone: 'Front / Hood',
      kitTier: 'core',
      widthMm: hoodW,
      heightMm: hoodH,
      sheetX: 810,
      sheetY: 45,
      outline: hoodOutline,
      cutouts: hoodCutouts,
      notes: '2017 Gen4 sculpted hood cowl with dual headlight & center intake cutouts',
    },
    {
      id: 'nose_bumper',
      code: 'G4-NS-01',
      name: 'Front Nose Cone & Upper Bumper',
      zone: 'Front / Hood',
      kitTier: 'core',
      widthMm: noseW,
      heightMm: noseH,
      sheetX: 870,
      sheetY: 580,
      outline: noseOutline,
      notes: 'Lower nose beak directly beneath twin headlights',
    },
    {
      id: 'side_lower_left',
      code: 'G4-LW-L2',
      name: 'Left Lower Belly Pan / Chin Fairing',
      zone: 'Side Panels',
      kitTier: 'core',
      widthMm: sideLowerW,
      heightMm: sideLowerH,
      sheetX: 35,
      sheetY: 870,
      outline: sideLowerLeftOutline,
      notes: 'High-impact lower left belly panel protection piece',
    },
    {
      id: 'side_lower_right',
      code: 'G4-LW-R2',
      name: 'Right Lower Belly Pan / Chin Fairing',
      zone: 'Side Panels',
      kitTier: 'core',
      widthMm: sideLowerW,
      heightMm: sideLowerH,
      sheetX: 600,
      sheetY: 870,
      mirrorOf: 'side_lower_left',
      outline: mirrorPolyX(sideLowerLeftOutline, sideLowerW),
      notes: 'High-impact lower right belly panel protection piece',
    },
    {
      id: 'console_tank',
      code: 'G4-CN-01',
      name: 'Console & Fuel Tank Shroud',
      zone: 'Console & Tank',
      kitTier: 'core',
      widthMm: consoleW,
      heightMm: consoleH,
      sheetX: 35,
      sheetY: 1095,
      outline: consoleOutline,
      cutouts: consoleCutouts,
      notes: 'Central knee-grip tank shroud with fuel cap relief cutout',
    },
    {
      id: 'tunnel_top',
      code: 'G4-TN-TP',
      name: `Tunnel Top Rear Deck (${trackLength}")`,
      zone: 'Tunnel & Rear',
      kitTier: 'tunnel',
      widthMm: tunnelTopW,
      heightMm: tunnelTopH,
      sheetX: 415,
      sheetY: 1095,
      outline: tunnelTopOutline,
      notes: 'Rear aluminum deck behind mountain seat with LinQ mount clearance',
    },
    {
      id: 'windshield_accent',
      code: 'G4-WS-01',
      name: 'Low-Profile Windshield Deflector',
      zone: 'Front / Hood',
      kitTier: 'pro',
      widthMm: shieldW,
      heightMm: shieldH,
      sheetX: 830,
      sheetY: 1095,
      outline: shieldOutline,
      notes: 'Summit SP low-cut mountain windscreen graphic overlay',
    },
    {
      id: 'a_arm_left',
      code: 'G4-AA-L1',
      name: 'Left RAS 3 Upper A-Arm Wrap',
      zone: 'Suspension & Accents',
      kitTier: 'pro',
      widthMm: aArmW,
      heightMm: aArmH,
      sheetX: 830,
      sheetY: 1275,
      outline: aArmOutline,
      notes: '36" narrow-stance RAS 3 front suspension left upper arm wrap',
    },
    {
      id: 'a_arm_right',
      code: 'G4-AA-R1',
      name: 'Right RAS 3 Upper A-Arm Wrap',
      zone: 'Suspension & Accents',
      kitTier: 'pro',
      widthMm: aArmW,
      heightMm: aArmH,
      sheetX: 830,
      sheetY: 1370,
      mirrorOf: 'a_arm_left',
      outline: mirrorPolyX(aArmOutline, aArmW),
      notes: '36" narrow-stance RAS 3 front suspension right upper arm wrap',
    },
    {
      id: 'handguard_left',
      code: 'G4-HG-L1',
      name: 'Left Mountain Handguard Accent',
      zone: 'Suspension & Accents',
      kitTier: 'pro',
      widthMm: guardW,
      heightMm: guardH,
      sheetX: 830,
      sheetY: 1475,
      outline: guardOutline,
      notes: 'Left handlebar wind/branch guard insert',
    },
    {
      id: 'handguard_right',
      code: 'G4-HG-R1',
      name: 'Right Mountain Handguard Accent',
      zone: 'Suspension & Accents',
      kitTier: 'pro',
      widthMm: guardW,
      heightMm: guardH,
      sheetX: 1050,
      sheetY: 1475,
      mirrorOf: 'handguard_left',
      outline: mirrorPolyX(guardOutline, guardW),
      notes: 'Right handlebar wind/branch guard insert',
    },
    {
      id: 'tunnel_side_left',
      code: `G4-TN-L${trackLength}`,
      name: `Left Tunnel Side (${trackLength}" Track)`,
      zone: 'Tunnel & Rear',
      kitTier: 'tunnel',
      widthMm: tunnelSideW,
      heightMm: tunnelSideH,
      sheetX: 35,
      sheetY: 1665,
      outline: tunnelLeftOutline,
      notes: `Full-length ${trackLength}" aluminum tunnel side wrap (${tunnelLen}mm true chassis length)`,
    },
    {
      id: 'tunnel_side_right',
      code: `G4-TN-R${trackLength}`,
      name: `Right Tunnel Side (${trackLength}" Track)`,
      zone: 'Tunnel & Rear',
      kitTier: 'tunnel',
      widthMm: tunnelSideW,
      heightMm: tunnelSideH,
      sheetX: 35,
      sheetY: 1855,
      mirrorOf: 'tunnel_side_left',
      outline: mirrorPolyX(tunnelLeftOutline, tunnelSideW),
      notes: `Mirrored ${trackLength}" right aluminum tunnel side wrap`,
    },
  ];
}

export function filterPanelsByCoverage(
  panels: Gen4PanelSpec[],
  coverageKit: WrapConfig['coverageKit']
): Gen4PanelSpec[] {
  if (coverageKit === 'front_body') {
    return panels.filter((p) => p.kitTier === 'core');
  }
  if (coverageKit === 'full_tunnel') {
    return panels.filter((p) => p.kitTier === 'core' || p.kitTier === 'tunnel');
  }
  return panels;
}

/**
 * Generates authentic Lake Tahoe bathymetric/topographic contour curves mapped inside any panel bounding box.
 * Inspired by Lake Tahoe's distinct elongated north-south alpine basin (Emerald Bay notch on SW corner).
 */
function buildTahoeTopoContours(
  w: number,
  h: number,
  centerXRatio: number,
  centerYRatio: number,
  scaleFactor: number,
  opacity: number
): VectorPolyline[] {
  const cx = w * centerXRatio;
  const cy = h * centerYRatio;
  const rxBase = Math.min(w, h) * 0.42 * scaleFactor;
  const ryBase = Math.min(w, h) * 0.62 * scaleFactor;

  const rings = [0.35, 0.56, 0.78, 1.0, 1.24, 1.5];
  const polylines: VectorPolyline[] = [];

  rings.forEach((ring, ringIdx) => {
    const pts: Point2D[] = [];
    const steps = 28;
    for (let i = 0; i < steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      // Organic Lake Tahoe shoreline modulation (pinched Emerald Bay indentation around 225 deg)
      const emeraldNotch = Math.exp(-Math.pow(theta - 3.85, 2) / 0.14) * 0.22;
      const sierraRidgeWave =
        0.08 * Math.sin(theta * 3 + ringIdx * 0.6) +
        0.04 * Math.cos(theta * 5 - ringIdx * 0.35);
      const rMod = ring * (1 + sierraRidgeWave - emeraldNotch);
      const x = cx + Math.cos(theta) * rxBase * rMod;
      const y = cy + Math.sin(theta) * ryBase * rMod;
      pts.push({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
    }
    polylines.push({
      points: pts,
      layer: 'topo',
      strokeWidthMm: ringIdx === 3 ? 1.8 : 1.05,
      opacity: opacity * (ringIdx === 3 ? 0.95 : 0.62),
      closed: true,
    });
  });

  return polylines;
}

/**
 * Generates faceted Sierra Nevada / Mount Tallac mountain peak polygons & neon alpine ridgelines
 * tailored specifically to each Gen4 panel's shape and orientation!
 */
export function generatePanelArtwork(panel: Gen4PanelSpec, config: WrapConfig): PanelArtwork {
  const { widthMm: w, heightMm: h, id, mirrorOf } = panel;
  const isMirrored = Boolean(mirrorOf);
  const polygons: VectorPolygon[] = [];
  const polylines: VectorPolyline[] = [];
  const texts: VectorTextItem[] = [];

  const chromeSpread = config.chromeKnockoutRatio; // 0.15 - 0.85

  // 1. Base Matte Black coverage block (slightly shifted so chrome vinyl shows on lower/upper aggressive edges)
  const mattePolygon = scalePoly(
    [
      [-0.05, -0.05],
      [1.05, -0.05],
      [1.05, 1.05],
      [-0.05, 1.05],
    ],
    w,
    h
  );
  polygons.push({ points: mattePolygon, layer: 'matte_base' });

  // 2. Exposed Chrome Vinyl Base Swaths (Aggressive ArcticFX angular lightning/mountain chrome knockouts)
  if (id.startsWith('side_upper')) {
    // Sweeping diagonal mirror-chrome alpine sky + snowfield reveal across the Gen4 cheek
    const chromeSky = scalePoly(
      [
        [0.0, 0.0],
        [0.52 + chromeSpread * 0.3, 0.0],
        [0.34 + chromeSpread * 0.25, 0.42],
        [0.0, 0.56],
      ],
      w,
      h
    );
    const chromeLowerShard = scalePoly(
      [
        [0.58 - chromeSpread * 0.18, 1.02],
        [0.88, 0.44 - chromeSpread * 0.12],
        [1.04, 0.48],
        [1.04, 1.02],
      ],
      w,
      h
    );
    const chromeSlash = scalePoly(
      [
        [0.24, 0.72],
        [0.64, 0.24],
        [0.72, 0.27],
        [0.36, 0.78],
      ],
      w,
      h
    );

    polygons.push(
      { points: chromeSky, layer: 'chrome_knockout' },
      { points: chromeLowerShard, layer: 'chrome_knockout' },
      { points: chromeSlash, layer: 'chrome_knockout', opacity: 0.92 }
    );

    // Mount Tallac / Desolation Sierra Nevada Mountain Range Silhouettes (Matte Black + Dark Facets)
    const ridgePeaks: [number, number][] =
      config.mountainStyle === 'mt_tallac'
        ? [
            [0.0, 0.76],
            [0.14, 0.48],
            [0.23, 0.58],
            [0.42, 0.18], // Mt. Tallac summit (9,738 ft)
            [0.52, 0.42],
            [0.66, 0.25], // Jake's Peak
            [0.78, 0.52],
            [0.91, 0.34],
            [1.05, 0.62],
            [1.05, 1.05],
            [0.0, 1.05],
          ]
        : config.mountainStyle === 'desolation'
        ? [
            [0.0, 0.68],
            [0.18, 0.34],
            [0.31, 0.54],
            [0.48, 0.14],
            [0.62, 0.48],
            [0.75, 0.22],
            [0.88, 0.44],
            [1.05, 0.28],
            [1.05, 1.05],
            [0.0, 1.05],
          ]
        : [
            [0.0, 0.82],
            [0.16, 0.52],
            [0.29, 0.38],
            [0.44, 0.48],
            [0.58, 0.2],
            [0.73, 0.36],
            [0.86, 0.28],
            [1.05, 0.58],
            [1.05, 1.05],
            [0.0, 1.05],
          ];

    polygons.push({ points: scalePoly(ridgePeaks, w, h), layer: 'matte_base' });

    // Faceted shadow planes on the Sierra peaks (gives multi-layered ArcticFX geometric depth)
    polygons.push(
      {
        points: scalePoly(
          [
            [0.42, 0.18],
            [0.52, 0.42],
            [0.44, 0.66],
            [0.31, 0.52],
          ],
          w,
          h
        ),
        layer: 'matte_facet',
      },
      {
        points: scalePoly(
          [
            [0.66, 0.25],
            [0.78, 0.52],
            [0.68, 0.78],
            [0.58, 0.54],
          ],
          w,
          h
        ),
        layer: 'matte_facet',
      },
      {
        points: scalePoly(
          [
            [0.14, 0.48],
            [0.23, 0.58],
            [0.19, 0.85],
            [0.08, 0.74],
          ],
          w,
          h
        ),
        layer: 'matte_facet',
      }
    );

    // Chrome alpine snow-face highlights carved into peak faces
    polygons.push(
      {
        points: scalePoly(
          [
            [0.42, 0.18],
            [0.45, 0.33],
            [0.37, 0.39],
            [0.34, 0.32],
          ],
          w,
          h
        ),
        layer: 'chrome_knockout',
      },
      {
        points: scalePoly(
          [
            [0.66, 0.25],
            [0.7, 0.38],
            [0.63, 0.42],
          ],
          w,
          h
        ),
        layer: 'chrome_knockout',
      }
    );

    // Neon Green High-Visibility Graphic Shards & Ridge Lines
    polygons.push(
      {
        points: scalePoly(
          [
            [0.06, 0.77],
            [0.42, 0.16],
            [0.445, 0.2],
            [0.11, 0.81],
          ],
          w,
          h
        ),
        layer: 'neon',
      },
      {
        points: scalePoly(
          [
            [0.46, 0.84],
            [0.86, 0.36],
            [0.91, 0.39],
            [0.54, 0.89],
          ],
          w,
          h
        ),
        layer: 'neon',
      },
      {
        points: scalePoly(
          [
            [0.64, 0.23],
            [0.675, 0.26],
            [0.81, 0.56],
            [0.77, 0.57],
          ],
          w,
          h
        ),
        layer: 'neon',
      },
      {
        points: scalePoly(
          [
            [0.16, 0.88],
            [0.48, 0.88],
            [0.45, 0.925],
            [0.13, 0.925],
          ],
          w,
          h
        ),
        layer: 'neon',
      }
    );

    // Razor neon mountain ridgeline accent stroke
    polylines.push({
      points: scalePoly(ridgePeaks.slice(0, 9), w, h),
      layer: 'neon',
      strokeWidthMm: 3.4,
      opacity: 0.96,
    });

    // Lake Tahoe Bathymetry / Topographic Contours woven into the matte black lower mountain
    if (config.showTahoeTopo) {
      polylines.push(
        ...buildTahoeTopoContours(w, h, 0.46, 0.68, 0.92, config.topoOpacity)
      );
    }

    // Crisp Motorsports Typography (Summit SP + Custom Tahoe Badge + Rider Number)
    texts.push({
      text: 'SUMMIT SP',
      x: w * 0.58,
      y: h * 0.84,
      fontSizeMm: 30,
      layer: 'chrome',
      rotationDeg: -8,
      anchor: 'middle',
      letterSpacingMm: 3,
      weight: 'bold',
      italic: true,
    });

    if (config.riderNumber.trim()) {
      texts.push({
        text: config.riderNumber.trim().slice(0, 4),
        x: w * 0.83,
        y: h * 0.72,
        fontSizeMm: 46,
        layer: 'neon',
        rotationDeg: -10,
        anchor: 'middle',
        letterSpacingMm: 1,
        weight: 'bold',
        italic: true,
      });
    }

    if (config.showCoordinates) {
      texts.push({
        text: '39.0968° N  120.0324° W',
        x: w * 0.32,
        y: h * 0.92,
        fontSizeMm: 9.5,
        layer: 'chrome',
        rotationDeg: 0,
        anchor: 'middle',
        letterSpacingMm: 1.4,
        weight: 'regular',
      });
    }
  } else if (id === 'hood_center') {
    // Symmetrical center hood with aggressive V-chevron chrome nose & twin mountain fangs
    polygons.push(
      {
        points: scalePoly(
          [
            [0.5, 0.04],
            [0.72 + chromeSpread * 0.14, 0.34],
            [0.5, 0.62],
            [0.28 - chromeSpread * 0.14, 0.34],
          ],
          w,
          h
        ),
        layer: 'chrome_knockout',
      },
      {
        points: scalePoly(
          [
            [0.5, 0.16],
            [0.64, 0.42],
            [0.5, 0.56],
            [0.36, 0.42],
          ],
          w,
          h
        ),
        layer: 'matte_base',
      },
      // Center mountain peak spire pointing up the hood
      {
        points: scalePoly(
          [
            [0.5, 0.24],
            [0.74, 0.78],
            [0.62, 0.96],
            [0.38, 0.96],
            [0.26, 0.78],
          ],
          w,
          h
        ),
        layer: 'matte_facet',
      },
      // Twin Neon Green Chevron Stripes framing headlights
      {
        points: scalePoly(
          [
            [0.5, 0.09],
            [0.82, 0.42],
            [0.76, 0.46],
            [0.5, 0.19],
            [0.24, 0.46],
            [0.18, 0.42],
          ],
          w,
          h
        ),
        layer: 'neon',
      },
      {
        points: scalePoly(
          [
            [0.5, 0.66],
            [0.72, 0.88],
            [0.66, 0.92],
            [0.5, 0.75],
            [0.34, 0.92],
            [0.28, 0.88],
          ],
          w,
          h
        ),
        layer: 'neon',
      },
      // Center Chrome Diamond Crest
      {
        points: scalePoly(
          [
            [0.5, 0.78],
            [0.57, 0.87],
            [0.5, 0.94],
            [0.43, 0.87],
          ],
          w,
          h
        ),
        layer: 'chrome_knockout',
      }
    );

    if (config.showTahoeTopo) {
      polylines.push(...buildTahoeTopoContours(w, h, 0.5, 0.74, 0.78, config.topoOpacity));
    }

    texts.push({
      text: '850 E-TEC',
      x: w * 0.5,
      y: h * 0.42,
      fontSizeMm: 22,
      layer: 'neon',
      anchor: 'middle',
      letterSpacingMm: 2.5,
      weight: 'bold',
      italic: true,
    });
  } else if (id.startsWith('tunnel_side')) {
    // Long aluminum tunnel side wrap — sweeping Sierra skyline + Tahoe badge + chrome rear kick
    const chromeSweep = scalePoly(
      [
        [0.0, 0.0],
        [0.32 + chromeSpread * 0.2, 0.0],
        [0.18 + chromeSpread * 0.18, 1.0],
        [0.0, 1.0],
      ],
      w,
      h
    );
    const chromeTail = scalePoly(
      [
        [0.76 - chromeSpread * 0.12, 0.0],
        [1.0, 0.0],
        [1.0, 1.0],
        [0.86 - chromeSpread * 0.1, 1.0],
      ],
      w,
      h
    );
    const tunnelMountain = scalePoly(
      [
        [0.12, 1.0],
        [0.22, 0.34],
        [0.29, 0.62],
        [0.39, 0.18],
        [0.48, 0.54],
        [0.59, 0.24],
        [0.68, 0.58],
        [0.79, 0.28],
        [0.88, 0.68],
        [0.96, 0.42],
        [1.02, 1.0],
      ],
      w,
      h
    );
    const neonSpeedBar = scalePoly(
      [
        [0.04, 0.76],
        [0.94, 0.76],
        [0.92, 0.86],
        [0.02, 0.86],
      ],
      w,
      h
    );
    const neonSlash = scalePoly(
      [
        [0.24, 0.0],
        [0.29, 0.0],
        [0.18, 1.0],
        [0.13, 1.0],
      ],
      w,
      h
    );

    polygons.push(
      { points: chromeSweep, layer: 'chrome_knockout' },
      { points: chromeTail, layer: 'chrome_knockout' },
      { points: tunnelMountain, layer: 'matte_facet' },
      { points: neonSpeedBar, layer: 'neon' },
      { points: neonSlash, layer: 'neon' }
    );

    polylines.push({
      points: scalePoly(
        [
          [0.12, 0.86],
          [0.22, 0.34],
          [0.29, 0.62],
          [0.39, 0.18],
          [0.48, 0.54],
          [0.59, 0.24],
          [0.68, 0.58],
          [0.79, 0.28],
          [0.88, 0.68],
        ],
        w,
        h
      ),
      layer: 'neon',
      strokeWidthMm: 2.8,
      opacity: 0.95,
    });

    if (config.showTahoeTopo) {
      polylines.push(...buildTahoeTopoContours(w, h, 0.52, 0.55, 1.45, config.topoOpacity * 0.85));
    }

    texts.push(
      {
        text: (config.customBadgeText || 'TAHOE 6225 FT').toUpperCase(),
        x: w * 0.53,
        y: h * 0.64,
        fontSizeMm: 36,
        layer: 'chrome',
        anchor: 'middle',
        letterSpacingMm: 5,
        weight: 'bold',
        italic: true,
      },
      {
        text: `SUMMIT SP ${config.trackLength}"`,
        x: w * 0.85,
        y: h * 0.56,
        fontSizeMm: 22,
        layer: 'matte_base',
        anchor: 'middle',
        letterSpacingMm: 2,
        weight: 'bold',
        italic: true,
      }
    );
  } else if (id === 'tunnel_top' || id === 'console_tank') {
    // Vertical symmetrical panels (Console & Rear Tunnel Deck)
    polygons.push(
      {
        points: scalePoly(
          [
            [0.5, 0.08],
            [0.86, 0.34],
            [0.76, 0.44],
            [0.5, 0.24],
            [0.24, 0.44],
            [0.14, 0.34],
          ],
          w,
          h
        ),
        layer: 'chrome_knockout',
      },
      {
        points: scalePoly(
          [
            [0.5, 0.32],
            [0.84, 0.68],
            [0.5, 0.88],
            [0.16, 0.68],
          ],
          w,
          h
        ),
        layer: 'matte_facet',
      },
      {
        points: scalePoly(
          [
            [0.5, 0.2],
            [0.88, 0.48],
            [0.83, 0.53],
            [0.5, 0.28],
            [0.17, 0.53],
            [0.12, 0.48],
          ],
          w,
          h
        ),
        layer: 'neon',
      },
      {
        points: scalePoly(
          [
            [0.5, 0.72],
            [0.78, 0.9],
            [0.72, 0.94],
            [0.5, 0.8],
            [0.28, 0.94],
            [0.22, 0.9],
          ],
          w,
          h
        ),
        layer: 'neon',
      }
    );

    if (config.showTahoeTopo) {
      polylines.push(...buildTahoeTopoContours(w, h, 0.5, 0.56, 0.85, config.topoOpacity));
    }

    if (id === 'tunnel_top') {
      texts.push({
        text: 'LAKE TAHOE',
        x: w * 0.5,
        y: h * 0.66,
        fontSizeMm: 28,
        layer: 'chrome',
        anchor: 'middle',
        letterSpacingMm: 3,
        weight: 'bold',
        italic: true,
      });
    }
  } else {
    // Lower chin cowls, nose cone, windshield, A-arms, handguards
    polygons.push(
      {
        points: scalePoly(
          [
            [0.0, 0.0],
            [0.44 + chromeSpread * 0.2, 0.0],
            [0.24 + chromeSpread * 0.16, 1.0],
            [0.0, 1.0],
          ],
          w,
          h
        ),
        layer: 'chrome_knockout',
      },
      {
        points: scalePoly(
          [
            [0.28, 1.0],
            [0.52, 0.26],
            [0.74, 0.56],
            [0.92, 0.22],
            [1.05, 1.0],
          ],
          w,
          h
        ),
        layer: 'matte_facet',
      },
      {
        points: scalePoly(
          [
            [0.18, 0.88],
            [0.56, 0.12],
            [0.64, 0.16],
            [0.28, 0.92],
          ],
          w,
          h
        ),
        layer: 'neon',
      },
      {
        points: scalePoly(
          [
            [0.64, 0.78],
            [0.92, 0.34],
            [0.96, 0.4],
            [0.7, 0.84],
          ],
          w,
          h
        ),
        layer: 'neon',
      }
    );

    if (config.showTahoeTopo) {
      polylines.push(...buildTahoeTopoContours(w, h, 0.62, 0.55, 0.95, config.topoOpacity * 0.8));
    }
  }

  // Mirror geometry horizontally for Right-hand symmetrical panels (keeping text readable!)
  if (isMirrored) {
    return {
      polygons: polygons.map((poly) => ({
        ...poly,
        points: mirrorPolyX(poly.points, w),
      })),
      polylines: polylines.map((line) => ({
        ...line,
        points: mirrorPolyX(line.points, w),
      })),
      texts: texts.map((t) => ({
        ...t,
        x: Number((w - t.x).toFixed(2)),
        rotationDeg: t.rotationDeg ? -t.rotationDeg : 0,
      })),
    };
  }

  return { polygons, polylines, texts };
}

/**
 * Computes physical roll dimensions (54-inch / 1370mm wide commercial wrap roll)
 */
export function getMasterSheetDimensions(panels: Gen4PanelSpec[]): {
  widthMm: number;
  heightMm: number;
} {
  const maxX = Math.max(...panels.map((p) => p.sheetX + p.widthMm), 1310);
  const maxY = Math.max(...panels.map((p) => p.sheetY + p.heightMm), 1560);
  return {
    widthMm: Math.max(1370, Math.ceil(maxX + 45)),
    heightMm: Math.ceil(maxY + 85),
  };
}
