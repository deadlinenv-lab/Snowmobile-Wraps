import React, { useMemo, useState } from 'react';
import { Download, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
  filterPanelsByCoverage,
  generatePanelArtwork,
  getGen4Panels,
  getMasterSheetDimensions,
  offsetPolygon,
  pointsToRoundedSvgPath,
  pointsToSvgPolygon,
} from '../data/gen4Template';
import { Gen4PanelSpec, WrapConfig } from '../types/wrap';

interface DieCutSheetCanvasProps {
  config: WrapConfig;
  selectedPanelId: string | null;
  onSelectPanel: (panelId: string | null) => void;
  onQuickExportPanel: (panelId: string, format: 'svg' | 'eps') => void;
}

export const DieCutSheetCanvas: React.FC<DieCutSheetCanvasProps> = ({
  config,
  selectedPanelId,
  onSelectPanel,
  onQuickExportPanel,
}) => {
  const [showCutContour, setShowCutContour] = useState(true);
  const [showBleed2mm, setShowBleed2mm] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [chromeKnockoutPreview, setChromeKnockoutPreview] = useState(false);
  const [zoom, setZoom] = useState(1);

  const panels = useMemo(
    () => filterPanelsByCoverage(getGen4Panels(config.trackLength), config.coverageKit),
    [config.trackLength, config.coverageKit]
  );

  const sheetDims = useMemo(() => getMasterSheetDimensions(panels), [panels]);
  const selectedPanel: Gen4PanelSpec | null = useMemo(
    () => panels.find((p) => p.id === selectedPanelId) || null,
    [panels, selectedPanelId]
  );

  const renderedPanels = useMemo(
    () =>
      panels.map((panel) => ({
        panel,
        artwork: generatePanelArtwork(panel, config),
        bleedOutline: offsetPolygon(panel.outline, 2),
      })),
    [panels, config]
  );

  const chromeFill = chromeKnockoutPreview
    ? '#FFFFFF'
    : config.substrate === 'stealth_matte'
    ? '#2A313C'
    : 'url(#sheetChromeGrad)';

  return (
    <div className="flex flex-col h-full bg-[#0C0F14] select-none">
      {/* CAD Die-Cut Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#1E242E] bg-[#11141B]">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-medium text-[#E8EDF5]">Victory Templates Gen4 Roll Layout</span>
          <span className="text-[#566173]" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#94A0B4]">
            {sheetDims.widthMm} × {sheetDims.heightMm} mm ({(sheetDims.widthMm / 25.4).toFixed(1)}&quot; × {(sheetDims.heightMm / 25.4).toFixed(1)}&quot;)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Layer visibility toggles */}
          <button
            type="button"
            onClick={() => setShowCutContour((v) => !v)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showCutContour
                ? 'bg-[#2A1424] border-[#EC008C]/60 text-[#FF77C6]'
                : 'bg-[#141820] border-[#252C38] text-[#8995A8]'
            }`}
          >
            CutContour
          </button>
          <button
            type="button"
            onClick={() => setShowBleed2mm((v) => !v)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showBleed2mm
                ? 'bg-[#0F242D] border-[#00B4D8]/60 text-[#72DDF7]'
                : 'bg-[#141820] border-[#252C38] text-[#8995A8]'
            }`}
          >
            +2mm Bleed
          </button>
          <button
            type="button"
            onClick={() => setChromeKnockoutPreview((v) => !v)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chromeKnockoutPreview
                ? 'bg-[#242B36] border-[#E8EDF5]/60 text-[#FFFFFF]'
                : 'bg-[#141820] border-[#252C38] text-[#8995A8]'
            }`}
          >
            Chrome Knockout
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showLabels
                ? 'bg-[#1B222D] border-[#3A4659] text-[#E8EDF5]'
                : 'bg-[#141820] border-[#252C38] text-[#8995A8]'
            }`}
          >
            Part Codes
          </button>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 ml-1 pl-2 border-l border-[#232A36]">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out"
              className="p-1.5 text-[#94A0B4] hover:text-[#E8EDF5] hover:bg-[#1B212C] rounded cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono tabular-nums text-xs text-[#94A0B4] w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in"
              className="p-1.5 text-[#94A0B4] hover:text-[#E8EDF5] hover:bg-[#1B212C] rounded cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              className="p-1.5 text-[#94A0B4] hover:text-[#E8EDF5] hover:bg-[#1B212C] rounded cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable CAD Artboard */}
      <div className="flex-1 overflow-auto p-6 flex justify-center items-start bg-[#0A0D11]">
        <div
          style={{
            width: `${Math.round(760 * zoom)}px`,
            transition: 'width 150ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="shrink-0 bg-[#151921] border border-[#262E3B] rounded-lg p-3 shadow-2xl"
        >
          <svg
            viewBox={`0 0 ${sheetDims.widthMm} ${sheetDims.heightMm}`}
            className="w-full h-auto block bg-[#E9EEF3] rounded"
            role="img"
            aria-label="2017 Ski-Doo Summit SP REV Gen4 1:1 Die-Cut Vinyl Wrap Vector Sheet"
          >
            <defs>
              <linearGradient id="sheetChromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7C8897" />
                <stop offset="24%" stopColor="#F2F7FC" />
                <stop offset="48%" stopColor="#94A1B0" />
                <stop offset="72%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#758190" />
              </linearGradient>
              <pattern id="mmGrid" width="100" height="100" patternUnits="userSpaceOnUse">
                <path
                  d="M 100 0 L 0 0 0 100"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />
              </pattern>

              {renderedPanels.map(({ panel, bleedOutline }) => {
                const clipOuter = showBleed2mm ? bleedOutline : panel.outline;
                const d =
                  pointsToRoundedSvgPath(clipOuter, 3) +
                  (panel.cutouts
                    ? ' ' + panel.cutouts.map((c) => pointsToRoundedSvgPath(c, 2)).join(' ')
                    : '');
                return (
                  <clipPath key={`clip-${panel.id}`} id={`sheet_clip_${panel.id}`}>
                    <path d={d} clipRule="evenodd" />
                  </clipPath>
                );
              })}
            </defs>

            {/* 100mm Engineering Grid */}
            <rect width={sheetDims.widthMm} height={sheetDims.heightMm} fill="url(#mmGrid)" />

            {/* Top & Left Millimeter Ruler Ticks */}
            <g fill="#475569" fontFamily="monospace" fontSize="14">
              {Array.from({ length: Math.floor(sheetDims.widthMm / 200) + 1 }).map((_, idx) => {
                const x = idx * 200;
                return (
                  <g key={`rx-${x}`}>
                    <line x1={x} y1={0} x2={x} y2={12} stroke="#64748B" strokeWidth="1.5" />
                    {x > 0 && <text x={x + 4} y={18}>{x}mm</text>}
                  </g>
                );
              })}
            </g>

            {/* Render Every Die-Cut Panel */}
            {renderedPanels.map(({ panel, artwork, bleedOutline }) => {
              const isSelected = selectedPanelId === panel.id;
              const cutPathD =
                pointsToRoundedSvgPath(panel.outline, 3) +
                (panel.cutouts
                  ? ' ' + panel.cutouts.map((c) => pointsToRoundedSvgPath(c, 2)).join(' ')
                  : '');

              return (
                <g
                  key={panel.id}
                  transform={`translate(${panel.sheetX}, ${panel.sheetY})`}
                  onClick={() => onSelectPanel(panel.id)}
                  className="cursor-pointer"
                >
                  {/* Selection Halo */}
                  {isSelected && (
                    <rect
                      x={-12}
                      y={-12}
                      width={panel.widthMm + 24}
                      height={panel.heightMm + 24}
                      rx="10"
                      fill="rgba(57, 255, 20, 0.14)"
                      stroke="#16A34A"
                      strokeWidth="3"
                      strokeDasharray="10 6"
                    />
                  )}

                  {/* Clipped Vector Artwork */}
                  <g clipPath={`url(#sheet_clip_${panel.id})`}>
                    <rect
                      x={-10}
                      y={-10}
                      width={panel.widthMm + 20}
                      height={panel.heightMm + 20}
                      fill={chromeFill}
                    />
                    {artwork.polygons.map((poly, idx) => {
                      let fill = config.matteBaseColor;
                      if (poly.layer === 'matte_facet') fill = config.secondaryDarkColor;
                      else if (poly.layer === 'neon') fill = config.neonAccentColor;
                      else if (poly.layer === 'chrome' || poly.layer === 'chrome_knockout')
                        fill = chromeFill;
                      if (poly.fillOverride) fill = poly.fillOverride;
                      return (
                        <polygon
                          key={`sp-${idx}`}
                          points={pointsToSvgPolygon(poly.points)}
                          fill={fill}
                          fillOpacity={poly.opacity ?? 1}
                        />
                      );
                    })}
                    {artwork.polylines.map((line, idx) => {
                      const stroke =
                        line.layer === 'chrome'
                          ? chromeKnockoutPreview
                            ? '#FFFFFF'
                            : '#E4ECF4'
                          : config.neonAccentColor;
                      return line.closed ? (
                        <polygon
                          key={`sl-${idx}`}
                          points={pointsToSvgPolygon(line.points)}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={line.strokeWidthMm}
                          strokeOpacity={line.opacity ?? 1}
                          strokeLinejoin="round"
                        />
                      ) : (
                        <polyline
                          key={`sl-${idx}`}
                          points={pointsToSvgPolygon(line.points)}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={line.strokeWidthMm}
                          strokeOpacity={line.opacity ?? 1}
                          strokeLinejoin="round"
                        />
                      );
                    })}
                    {artwork.texts.map((t, idx) => {
                      const fill =
                        t.layer === 'neon'
                          ? config.neonAccentColor
                          : t.layer === 'chrome'
                          ? '#FFFFFF'
                          : config.matteBaseColor;
                      return (
                        <text
                          key={`st-${idx}`}
                          x={t.x}
                          y={t.y}
                          fill={fill}
                          fontFamily="'Barlow Condensed', sans-serif"
                          fontSize={t.fontSizeMm}
                          fontWeight={t.weight === 'bold' ? 700 : 400}
                          fontStyle={t.italic ? 'italic' : 'normal'}
                          textAnchor={t.anchor || 'middle'}
                          letterSpacing={t.letterSpacingMm || 0}
                          transform={
                            t.rotationDeg ? `rotate(${t.rotationDeg} ${t.x} ${t.y})` : undefined
                          }
                        >
                          {t.text}
                        </text>
                      );
                    })}
                  </g>

                  {/* +2mm Bleed Outline */}
                  {showBleed2mm && (
                    <path
                      d={pointsToRoundedSvgPath(bleedOutline, 3.5)}
                      fill="none"
                      stroke="#00B4D8"
                      strokeWidth="2.2"
                      strokeDasharray="8 5"
                    />
                  )}

                  {/* CutContour Spot Color Line (Magenta) */}
                  {showCutContour && (
                    <path
                      d={cutPathD}
                      fill="none"
                      stroke="#EC008C"
                      strokeWidth="2.6"
                      fillRule="evenodd"
                    />
                  )}

                  {/* Part Code Label */}
                  {showLabels && (
                    <text
                      x={4}
                      y={-7}
                      fontFamily="monospace"
                      fontSize="16"
                      fontWeight="600"
                      fill="#1E293B"
                    >
                      {panel.code} · {panel.widthMm}×{panel.heightMm}mm
                    </text>
                  )}
                </g>
              );
            })}

            {/* Optical Plotter Registration Crop Marks + 100mm Calibration Bar */}
            <g stroke="#0F172A" fill="#0F172A">
              {[
                [16, 16],
                [sheetDims.widthMm - 16, 16],
                [16, sheetDims.heightMm - 16],
                [sheetDims.widthMm - 16, sheetDims.heightMm - 16],
              ].map(([rx, ry], idx) => (
                <g key={`reg-${idx}`}>
                  <circle cx={rx} cy={ry} r="6" fill="none" strokeWidth="1.5" />
                  <circle cx={rx} cy={ry} r="2" />
                  <line x1={rx - 11} y1={ry} x2={rx + 11} y2={ry} strokeWidth="1.2" />
                  <line x1={rx} y1={ry - 11} x2={rx} y2={ry + 11} strokeWidth="1.2" />
                </g>
              ))}
              <rect x={35} y={sheetDims.heightMm - 28} width={100} height={8} />
              <text
                x={145}
                y={sheetDims.heightMm - 20}
                fontFamily="monospace"
                fontSize="16"
                fill="#0F172A"
              >
                100.0 mm TRUE-SCALE CALIBRATION BAR · VICTORY GEN4 SPEC · CUTCONTOUR #EC008C
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Bottom Selected Piece Action Strip */}
      <div className="px-5 py-3 border-t border-[#1E242E] bg-[#11141B] flex flex-wrap items-center justify-between gap-4 text-xs">
        {selectedPanel ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[#39FF14] font-medium">{selectedPanel.code}</span>
              <span className="font-semibold text-[#E8EDF5]">{selectedPanel.name}</span>
              <span className="text-[#566173]" aria-hidden="true">·</span>
              <span className="text-[#94A0B4]">{selectedPanel.notes}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onQuickExportPanel(selectedPanel.id, 'svg')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E8EDF5] bg-[#1B212C] hover:bg-[#242C3A] border border-[#2D3646] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export .SVG
              </button>
              <button
                type="button"
                onClick={() => onQuickExportPanel(selectedPanel.id, 'eps')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#090B0E] bg-[#39FF14] hover:bg-[#52FF33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export .EPS
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between w-full gap-4 text-[#8995A8]">
            <span>
              Click any panel on the 54&quot; print roll to inspect cut tolerances or download a standalone single-piece vector.
            </span>
            <span className="font-mono tabular-nums text-[#94A0B4]">
              Magenta = CutContour (0.25pt) · Cyan = +2mm Bleed
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
