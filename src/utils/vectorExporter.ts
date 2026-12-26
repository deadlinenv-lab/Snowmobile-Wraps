import {
  filterPanelsByCoverage,
  generatePanelArtwork,
  getGen4Panels,
  getMasterSheetDimensions,
  offsetPolygon,
  pointsToRoundedSvgPath,
  pointsToSvgPolygon,
} from '../data/gen4Template';
import { ExportOptions, Gen4PanelSpec, Point2D, WrapConfig } from '../types/wrap';

const MM_TO_PT = 2.83464567;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapePsString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return [0.07, 0.08, 0.09];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [
    Number(r.toFixed(4)),
    Number(g.toFixed(4)),
    Number(b.toFixed(4)),
  ];
}

function getTargetPanels(config: WrapConfig, scope: ExportOptions['scope']): {
  panels: Gen4PanelSpec[];
  sheetW: number;
  sheetH: number;
  offsetX: number;
  offsetY: number;
} {
  const allPanels = filterPanelsByCoverage(getGen4Panels(config.trackLength), config.coverageKit);

  if (scope === 'master') {
    const dims = getMasterSheetDimensions(allPanels);
    return {
      panels: allPanels,
      sheetW: dims.widthMm,
      sheetH: dims.heightMm,
      offsetX: 0,
      offsetY: 0,
    };
  }

  const single = allPanels.find((p) => p.id === scope) || allPanels[0];
  const margin = 30;
  return {
    panels: [
      {
        ...single,
        sheetX: margin,
        sheetY: margin,
      },
    ],
    sheetW: Math.ceil(single.widthMm + margin * 2),
    sheetH: Math.ceil(single.heightMm + margin * 2 + 45),
    offsetX: 0,
    offsetY: 0,
  };
}

function buildCombinedEvenOddPath(outer: Point2D[], cutouts?: Point2D[][]): string {
  let d = pointsToRoundedSvgPath(outer, 3);
  if (cutouts && cutouts.length > 0) {
    for (const hole of cutouts) {
      d += ' ' + pointsToRoundedSvgPath(hole, 2);
    }
  }
  return d;
}

/**
 * Generates an industrial-grade, 1:1 millimeter scale, multi-layered SVG ready for Adobe Illustrator,
 * CorelDRAW, Inkscape, and Roland VersaWorks vinyl plotters.
 */
export function generateVectorSVG(config: WrapConfig, options: ExportOptions): string {
  const { panels, sheetW, sheetH } = getTargetPanels(config, options.scope);
  const chromeFillRef = options.chromeAsKnockoutWhite ? '#FFFFFF' : 'url(#chromeVinylBase)';
  const chromeTextFill = options.chromeAsKnockoutWhite ? '#FFFFFF' : '#E4ECF4';

  const clipDefs: string[] = [];
  const artworkGroups: string[] = [];
  const bleedPaths: string[] = [];
  const cutPaths: string[] = [];

  for (const panel of panels) {
    const artwork = generatePanelArtwork(panel, config);
    const bleedOutline = offsetPolygon(panel.outline, 2);
    const clipOutline = options.includeBleed2mm ? bleedOutline : panel.outline;
    const clipPathD = buildCombinedEvenOddPath(clipOutline, panel.cutouts);
    const cutPathD = buildCombinedEvenOddPath(panel.outline, panel.cutouts);

    const clipId = `clip_${panel.id}`;
    clipDefs.push(
      `    <clipPath id="${clipId}" clipPathUnits="userSpaceOnUse">\n` +
        `      <path d="${clipPathD}" clip-rule="evenodd" />\n` +
        `    </clipPath>`
    );

    const polySvg = artwork.polygons
      .map((poly) => {
        let fill = config.matteBaseColor;
        if (poly.layer === 'matte_facet') fill = config.secondaryDarkColor;
        else if (poly.layer === 'neon') fill = config.neonAccentColor;
        else if (poly.layer === 'chrome' || poly.layer === 'chrome_knockout') fill = chromeFillRef;
        if (poly.fillOverride) fill = poly.fillOverride;

        const opacityAttr = poly.opacity !== undefined && poly.opacity < 1 ? ` fill-opacity="${poly.opacity}"` : '';
        return `        <polygon points="${pointsToSvgPolygon(poly.points)}" fill="${fill}"${opacityAttr} />`;
      })
      .join('\n');

    const lineSvg = artwork.polylines
      .map((line) => {
        const stroke =
          line.layer === 'chrome'
            ? chromeTextFill
            : config.neonAccentColor;
        const opacityAttr = line.opacity !== undefined && line.opacity < 1 ? ` stroke-opacity="${line.opacity}"` : '';
        const tag = line.closed ? 'polygon' : 'polyline';
        return `        <${tag} points="${pointsToSvgPolygon(line.points)}" fill="none" stroke="${stroke}" stroke-width="${line.strokeWidthMm}" stroke-linejoin="round" stroke-linecap="round"${opacityAttr} />`;
      })
      .join('\n');

    const textSvg = artwork.texts
      .map((t) => {
        const fill =
          t.layer === 'neon'
            ? config.neonAccentColor
            : t.layer === 'chrome'
            ? chromeTextFill
            : config.matteBaseColor;
        const transformAttr = t.rotationDeg
          ? ` transform="rotate(${t.rotationDeg} ${t.x.toFixed(2)} ${t.y.toFixed(2)})"`
          : '';
        const fontStyle = t.italic ? 'italic' : 'normal';
        const fontWeight = t.weight === 'bold' ? '700' : '400';
        const ls = t.letterSpacingMm ? ` letter-spacing="${t.letterSpacingMm}"` : '';
        return `        <text x="${t.x.toFixed(2)}" y="${t.y.toFixed(2)}" fill="${fill}" font-family="'Barlow Condensed', 'Arial Narrow', Arial, sans-serif" font-size="${t.fontSizeMm}" font-weight="${fontWeight}" font-style="${fontStyle}" text-anchor="${t.anchor || 'middle'}"${ls}${transformAttr}>${escapeXml(t.text)}</text>`;
      })
      .join('\n');

    artworkGroups.push(
      `    <g id="Panel_${panel.id}" data-code="${panel.code}" transform="translate(${panel.sheetX}, ${panel.sheetY})">\n` +
        `      <g clip-path="url(#${clipId})">\n` +
        `        <!-- Base Chrome Vinyl Layer -->\n` +
        `        <rect x="-10" y="-10" width="${panel.widthMm + 20}" height="${panel.heightMm + 20}" fill="${chromeFillRef}" />\n` +
        `${polySvg}\n` +
        `${lineSvg}\n` +
        `${textSvg}\n` +
        `      </g>\n` +
        `    </g>`
    );

    if (options.includeBleed2mm) {
      bleedPaths.push(
        `    <path id="Bleed_${panel.id}" transform="translate(${panel.sheetX}, ${panel.sheetY})" d="${pointsToRoundedSvgPath(bleedOutline, 3.5)}" fill="none" stroke="#00B4D8" stroke-width="0.4" stroke-dasharray="3 2" />`
      );
    }

    if (options.includeCutContour) {
      cutPaths.push(
        `    <path id="Cut_${panel.id}" transform="translate(${panel.sheetX}, ${panel.sheetY})" d="${cutPathD}" fill="none" stroke="#EC008C" stroke-width="0.35" fill-rule="evenodd" />`
      );
    }
  }

  // Optical plotter registration marks (Roland Quadralign / Summa OPOS style 10mm targets)
  const regMarksSvg = options.includeRegistrationMarks
    ? `  <g id="Registration_Marks" stroke="#111111" fill="#111111">\n` +
      [
        [15, 15],
        [sheetW - 15, 15],
        [15, sheetH - 15],
        [sheetW - 15, sheetH - 15],
      ]
        .map(
          ([rx, ry]) =>
            `    <circle cx="${rx}" cy="${ry}" r="4.5" fill="none" stroke-width="0.6" />\n` +
            `    <circle cx="${rx}" cy="${ry}" r="1.5" />\n` +
            `    <line x1="${rx - 8}" y1="${ry}" x2="${rx + 8}" y2="${ry}" stroke-width="0.5" />\n` +
            `    <line x1="${rx}" y1="${ry - 8}" x2="${rx}" y2="${ry + 8}" stroke-width="0.5" />`
        )
        .join('\n') +
      `\n    <!-- 100mm True-Scale Calibration Bar -->\n` +
      `    <rect x="35" y="${sheetH - 22}" width="100" height="4" fill="#111111" />\n` +
      `    <text x="142" y="${sheetH - 18.5}" font-family="monospace" font-size="6.5" fill="#111111">100.0 mm TRUE-SCALE CALIBRATION BAR (1:1 GEN4)</text>\n` +
      `  </g>`
    : '';

  const legendSvg = options.includeMetadataLegend
    ? `  <g id="Template_Spec_Legend" font-family="monospace" font-size="7" fill="#333333">\n` +
      `    <text x="35" y="${sheetH - 32}">2017 SKI-DOO SUMMIT SP 850 E-TEC (REV GEN4 NARROW) · TRACK: ${config.trackLength}&quot; · TEMPLATE SPEC: VICTORY GEN4 1:1 (+2MM BLEED)</text>\n` +
      `    <text x="35" y="${sheetH - 42}">SUBSTRATE: ${config.substrate.toUpperCase()} · LAMINATE: ${config.overlaminate.toUpperCase()} · CUTCONTOUR: MAGENTA #EC008C (0.25PT) · PIECES: ${panels.length}</text>\n` +
      `  </g>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="${sheetW}mm"
     height="${sheetH}mm"
     viewBox="0 0 ${sheetW} ${sheetH}"
     version="1.1">
  <title>2017 Ski-Doo Summit SP REV Gen4 Vinyl Wrap — Lake Tahoe Matte Black &amp; Neon Green on Chrome</title>
  <desc>1:1 Real-Scale Print &amp; Cut Vector Sheet generated by TahoeWrap Studio. Compatible with Adobe Illustrator, CorelDRAW, Roland VersaWorks, and Summa OPOS.</desc>
  <defs>
    <linearGradient id="chromeVinylBase" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B96A3" />
      <stop offset="22%" stop-color="#F1F6FA" />
      <stop offset="46%" stop-color="#9BA8B7" />
      <stop offset="68%" stop-color="#FFFFFF" />
      <stop offset="86%" stop-color="#7B8794" />
      <stop offset="100%" stop-color="#DCE5EE" />
    </linearGradient>
${clipDefs.join('\n')}
  </defs>

  <!-- Print Media Roll Backdrop (Non-Printing Reference) -->
  <g id="Media_Roll_Bounds">
    <rect x="0" y="0" width="${sheetW}" height="${sheetH}" fill="#F4F6F8" stroke="#CBD5E1" stroke-width="0.5" />
  </g>

  <!-- Printable Wrap Artwork (Clipped to +2mm Bleed) -->
  <g id="Artwork_Layers">
${artworkGroups.join('\n')}
  </g>

  <!-- +2mm Bleed Verification Outlines (Non-Printing Reference) -->
  <g id="Bleed_2mm">
${bleedPaths.join('\n')}
  </g>

  <!-- Plotter Die-Cut Paths (Set Stroke to CutContour Spot Color in RIP) -->
  <g id="CutContour">
${cutPaths.join('\n')}
  </g>

${legendSvg}
${regMarksSvg}
</svg>
`;
}

/**
 * Converts local mm coordinates to PostScript points (origin bottom-left).
 */
function mmToPs(xMm: number, yMm: number, sheetHeightMm: number): [number, number] {
  const px = xMm * MM_TO_PT;
  const py = (sheetHeightMm - yMm) * MM_TO_PT;
  return [Number(px.toFixed(2)), Number(py.toFixed(2))];
}

function psPolygonCommands(
  pts: Point2D[],
  offsetXMm: number,
  offsetYMm: number,
  sheetHeightMm: number,
  closePath = true
): string {
  if (pts.length === 0) return '';
  const cmds: string[] = [];
  pts.forEach((p, idx) => {
    const [px, py] = mmToPs(offsetXMm + p.x, offsetYMm + p.y, sheetHeightMm);
    cmds.push(`${px} ${py} ${idx === 0 ? 'moveto' : 'lineto'}`);
  });
  if (closePath) cmds.push('closepath');
  return cmds.join('\n');
}

/**
 * Generates an authentic, standards-compliant Adobe Encapsulated PostScript (%!PS-Adobe-3.0 EPSF-3.0)
 * file with real CMYK/RGB vectors, even-odd panel clipping, and a dedicated (CutContour) spot color
 * separation recognized directly by Adobe Illustrator, CorelDRAW, and Roland VersaWorks RIP software.
 */
export function generateVectorEPS(config: WrapConfig, options: ExportOptions): string {
  const { panels, sheetW, sheetH } = getTargetPanels(config, options.scope);
  const bbW = Math.ceil(sheetW * MM_TO_PT);
  const bbH = Math.ceil(sheetH * MM_TO_PT);

  const matteRgb = hexToRgb01(config.matteBaseColor);
  const facetRgb = hexToRgb01(config.secondaryDarkColor);
  const neonRgb = hexToRgb01(config.neonAccentColor);
  const chromeRgb: [number, number, number] = options.chromeAsKnockoutWhite
    ? [1.0, 1.0, 1.0]
    : [0.84, 0.88, 0.92];

  const lines: string[] = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${bbW} ${bbH}`,
    `%%HiResBoundingBox: 0.00 0.00 ${(sheetW * MM_TO_PT).toFixed(2)} ${(sheetH * MM_TO_PT).toFixed(2)}`,
    '%%Creator: TahoeWrap Studio Vector Engine (2017 Ski-Doo Summit SP REV Gen4)',
    `%%Title: 2017_SkiDoo_Summit_SP_Gen4_${config.trackLength}_LakeTahoe_Chrome_Wrap.eps`,
    `%%CreationDate: ${new Date().toISOString()}`,
    '%%LanguageLevel: 3',
    '%%DocumentCustomColors: (CutContour)',
    '%%CMYKCustomColor: 0 1 0 0 (CutContour)',
    '%%EndComments',
    '%%BeginProlog',
    '/setCutContour {',
    '  [ /Separation (CutContour) /DeviceCMYK { dup 0 mul exch dup 1 mul exch dup 0 mul exch 0 mul } ] setcolorspace',
    '  1 setcolor',
    '  0.25 setlinewidth',
    '} bind def',
    '/setBleedColor {',
    '  /DeviceRGB setcolorspace',
    '  0.0 0.705 0.847 setrgbcolor',
    '  0.6 setlinewidth',
    '  [4 3] 0 setdash',
    '} bind def',
    '%%EndProlog',
    '1 setlinejoin 1 setlinecap',
    '',
    '% White print roll reference canvas',
    '/DeviceRGB setcolorspace',
    '0.96 0.97 0.98 setrgbcolor',
    `0 0 ${bbW} ${bbH} rectfill`,
    '',
  ];

  // Render each panel with exact even-odd clipping
  for (const panel of panels) {
    const artwork = generatePanelArtwork(panel, config);
    const bleedOutline = offsetPolygon(panel.outline, 2);
    const clipOutline = options.includeBleed2mm ? bleedOutline : panel.outline;

    lines.push(`% ================= PANEL: ${panel.code} — ${panel.name} =================`);
    lines.push('gsave');
    lines.push('newpath');
    lines.push(psPolygonCommands(clipOutline, panel.sheetX, panel.sheetY, sheetH, true));
    if (panel.cutouts && panel.cutouts.length > 0) {
      for (const hole of panel.cutouts) {
        lines.push(psPolygonCommands(hole, panel.sheetX, panel.sheetY, sheetH, true));
      }
    }
    lines.push('eoclip newpath');

    // Fill chrome vinyl substrate base
    lines.push('/DeviceRGB setcolorspace');
    lines.push(`${chromeRgb[0]} ${chromeRgb[1]} ${chromeRgb[2]} setrgbcolor`);
    const [bx, by] = mmToPs(panel.sheetX - 8, panel.sheetY + panel.heightMm + 8, sheetH);
    lines.push(
      `${bx} ${by} ${((panel.widthMm + 16) * MM_TO_PT).toFixed(2)} ${((panel.heightMm + 16) * MM_TO_PT).toFixed(2)} rectfill`
    );

    // Polygons (Matte Black, Mountain Facets, Chrome Knockouts, Neon Accents)
    for (const poly of artwork.polygons) {
      let rgb = matteRgb;
      if (poly.layer === 'matte_facet') rgb = facetRgb;
      else if (poly.layer === 'neon') rgb = neonRgb;
      else if (poly.layer === 'chrome' || poly.layer === 'chrome_knockout') rgb = chromeRgb;

      lines.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} setrgbcolor`);
      lines.push('newpath');
      lines.push(psPolygonCommands(poly.points, panel.sheetX, panel.sheetY, sheetH, true));
      lines.push('fill');
    }

    // Polylines (Neon Ridgelines & Lake Tahoe Topographic Contours)
    for (const pl of artwork.polylines) {
      const rgb = pl.layer === 'chrome' ? chromeRgb : neonRgb;
      lines.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} setrgbcolor`);
      lines.push(`${(pl.strokeWidthMm * MM_TO_PT).toFixed(2)} setlinewidth`);
      lines.push('newpath');
      lines.push(psPolygonCommands(pl.points, panel.sheetX, panel.sheetY, sheetH, Boolean(pl.closed)));
      lines.push('stroke');
    }

    // Typography Accents
    for (const t of artwork.texts) {
      const rgb =
        t.layer === 'neon'
          ? neonRgb
          : t.layer === 'chrome'
          ? chromeRgb
          : matteRgb;
      const [tx, ty] = mmToPs(panel.sheetX + t.x, panel.sheetY + t.y, sheetH);
      const fontName = t.italic
        ? '/Helvetica-BoldOblique'
        : t.weight === 'bold'
        ? '/Helvetica-Bold'
        : '/Helvetica';
      const fontPt = Number((t.fontSizeMm * MM_TO_PT * 0.92).toFixed(2));
      lines.push('gsave');
      lines.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} setrgbcolor`);
      lines.push(`${fontName} findfont ${fontPt} scalefont setfont`);
      lines.push(`${tx} ${ty} translate`);
      if (t.rotationDeg) {
        lines.push(`${-t.rotationDeg} rotate`);
      }
      const safeText = escapePsString(t.text);
      if (t.anchor === 'middle') {
        lines.push(`(${safeText}) dup stringwidth pop 2 div neg 0 moveto show`);
      } else {
        lines.push(`0 0 moveto (${safeText}) show`);
      }
      lines.push('grestore');
    }

    lines.push('grestore');

    // +2mm Bleed Guide Outline
    if (options.includeBleed2mm) {
      lines.push('gsave');
      lines.push('setBleedColor');
      lines.push('newpath');
      lines.push(psPolygonCommands(bleedOutline, panel.sheetX, panel.sheetY, sheetH, true));
      lines.push('stroke');
      lines.push('grestore');
    }

    // Dedicated Roland/Summa (CutContour) Spot Color Vector Path
    if (options.includeCutContour) {
      lines.push('gsave');
      lines.push('setCutContour');
      lines.push('newpath');
      lines.push(psPolygonCommands(panel.outline, panel.sheetX, panel.sheetY, sheetH, true));
      lines.push('stroke');
      if (panel.cutouts && panel.cutouts.length > 0) {
        for (const hole of panel.cutouts) {
          lines.push('newpath');
          lines.push(psPolygonCommands(hole, panel.sheetX, panel.sheetY, sheetH, true));
          lines.push('stroke');
        }
      }
      lines.push('grestore');
    }
    lines.push('');
  }

  // Registration Marks & 100mm True-Scale Calibration Bar
  if (options.includeRegistrationMarks) {
    lines.push('% Optical Plotter Registration Marks');
    lines.push('gsave /DeviceRGB setcolorspace 0.08 0.08 0.08 setrgbcolor 0.8 setlinewidth');
    const regCoords: [number, number][] = [
      [15, 15],
      [sheetW - 15, 15],
      [15, sheetH - 15],
      [sheetW - 15, sheetH - 15],
    ];
    for (const [rx, ry] of regCoords) {
      const [px, py] = mmToPs(rx, ry, sheetH);
      lines.push(`newpath ${px} ${py} ${(4.5 * MM_TO_PT).toFixed(2)} 0 360 arc stroke`);
      lines.push(`newpath ${px} ${py} ${(1.5 * MM_TO_PT).toFixed(2)} 0 360 arc fill`);
      lines.push(`newpath ${(px - 22).toFixed(2)} ${py} moveto ${(px + 22).toFixed(2)} ${py} lineto stroke`);
      lines.push(`newpath ${px} ${(py - 22).toFixed(2)} moveto ${px} ${(py + 22).toFixed(2)} lineto stroke`);
    }
    const [calX, calY] = mmToPs(35, sheetH - 18, sheetH);
    lines.push(`${calX} ${calY} ${(100 * MM_TO_PT).toFixed(2)} ${(4 * MM_TO_PT).toFixed(2)} rectfill`);
    lines.push('/Courier findfont 14 scalefont setfont');
    lines.push(`${(calX + 105 * MM_TO_PT).toFixed(2)} ${(calY + 2).toFixed(2)} moveto (100.0 mm TRUE-SCALE CALIBRATION BAR) show`);
    lines.push('grestore');
  }

  if (options.includeMetadataLegend) {
    const [lx, ly] = mmToPs(35, sheetH - 34, sheetH);
    lines.push('gsave /DeviceRGB setcolorspace 0.15 0.15 0.15 setrgbcolor /Courier findfont 15 scalefont setfont');
    lines.push(
      `${lx} ${ly} moveto (${escapePsString(
        `2017 SKI-DOO SUMMIT SP 850 GEN4 | TRACK: ${config.trackLength}" | SUBSTRATE: ${config.substrate.toUpperCase()} | CUTCONTOUR: SPOT MAGENTA`
      )}) show`
    );
    lines.push('grestore');
  }

  lines.push('showpage');
  lines.push('%%EOF');
  return lines.join('\n');
}

export function getExportMetadata(config: WrapConfig, options: ExportOptions): {
  panelCount: number;
  widthMm: number;
  heightMm: number;
  widthIn: string;
  heightIn: string;
  filename: string;
} {
  const { panels, sheetW, sheetH } = getTargetPanels(config, options.scope);
  const scopeSlug = options.scope === 'master' ? `FullKit_${config.trackLength}in` : options.scope;
  const filename = `2017_SkiDoo_Summit_SP_Gen4_Tahoe_${scopeSlug}.${options.format}`;
  return {
    panelCount: panels.length,
    widthMm: sheetW,
    heightMm: sheetH,
    widthIn: (sheetW / 25.4).toFixed(1),
    heightIn: (sheetH / 25.4).toFixed(1),
    filename,
  };
}

export function triggerFileDownload(content: string, filename: string, format: 'svg' | 'eps'): void {
  const mime = format === 'svg' ? 'image/svg+xml;charset=utf-8' : 'application/postscript;charset=utf-8';
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
