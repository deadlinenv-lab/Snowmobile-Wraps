import React, { useMemo } from 'react';
import { Download, Eye, Layers, Sparkles } from 'lucide-react';
import {
  filterPanelsByCoverage,
  generatePanelArtwork,
  getGen4Panels,
  pointsToRoundedSvgPath,
  pointsToSvgPolygon,
} from '../data/gen4Template';
import { Gen4PanelSpec, SledCameraAngle, WrapConfig } from '../types/wrap';

interface SledPreviewCanvasProps {
  config: WrapConfig;
  cameraAngle: SledCameraAngle;
  onCameraAngleChange: (angle: SledCameraAngle) => void;
  selectedPanelId: string | null;
  onSelectPanel: (panelId: string | null) => void;
  onQuickExportPanel: (panelId: string, format: 'svg' | 'eps') => void;
}

/**
 * Reusable live chrome + matte + neon vector panel renderer for SVG viewports.
 */
function RenderPanelArtInsideClip({
  panel,
  config,
  chromeGradId,
  clipId,
}: {
  panel: Gen4PanelSpec;
  config: WrapConfig;
  chromeGradId: string;
  clipId: string;
}) {
  const artwork = useMemo(() => generatePanelArtwork(panel, config), [panel, config]);
  const chromeFill = config.substrate === 'stealth_matte' ? '#2A313C' : `url(#${chromeGradId})`;
  const chromeStroke = config.substrate === 'stealth_matte' ? '#94A3B8' : '#EBF2F8';

  return (
    <g clipPath={`url(#${clipId})`}>
      <rect x={-10} y={-10} width={panel.widthMm + 20} height={panel.heightMm + 20} fill={chromeFill} />
      {artwork.polygons.map((poly, idx) => {
        let fill = config.matteBaseColor;
        if (poly.layer === 'matte_facet') fill = config.secondaryDarkColor;
        else if (poly.layer === 'neon') fill = config.neonAccentColor;
        else if (poly.layer === 'chrome' || poly.layer === 'chrome_knockout') fill = chromeFill;
        if (poly.fillOverride) fill = poly.fillOverride;
        return (
          <polygon
            key={`p-${idx}`}
            points={pointsToSvgPolygon(poly.points)}
            fill={fill}
            fillOpacity={poly.opacity ?? 1}
          />
        );
      })}
      {artwork.polylines.map((line, idx) => {
        const stroke = line.layer === 'chrome' ? chromeStroke : config.neonAccentColor;
        return line.closed ? (
          <polygon
            key={`l-${idx}`}
            points={pointsToSvgPolygon(line.points)}
            fill="none"
            stroke={stroke}
            strokeWidth={line.strokeWidthMm}
            strokeOpacity={line.opacity ?? 1}
            strokeLinejoin="round"
          />
        ) : (
          <polyline
            key={`l-${idx}`}
            points={pointsToSvgPolygon(line.points)}
            fill="none"
            stroke={stroke}
            strokeWidth={line.strokeWidthMm}
            strokeOpacity={line.opacity ?? 1}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        );
      })}
      {artwork.texts.map((t, idx) => {
        const fill =
          t.layer === 'neon'
            ? config.neonAccentColor
            : t.layer === 'chrome'
            ? chromeStroke
            : config.matteBaseColor;
        return (
          <text
            key={`t-${idx}`}
            x={t.x}
            y={t.y}
            fill={fill}
            fontFamily="'Barlow Condensed', sans-serif"
            fontSize={t.fontSizeMm}
            fontWeight={t.weight === 'bold' ? 700 : 400}
            fontStyle={t.italic ? 'italic' : 'normal'}
            textAnchor={t.anchor || 'middle'}
            letterSpacing={t.letterSpacingMm || 0}
            transform={t.rotationDeg ? `rotate(${t.rotationDeg} ${t.x} ${t.y})` : undefined}
          >
            {t.text}
          </text>
        );
      })}
    </g>
  );
}

/**
 * Generates SVG chrome substrate linearGradient stops responsive to substrate type & studio lighting angle.
 */
function ChromeGradientDef({ id, config }: { id: string; config: WrapConfig }) {
  const rad = (config.lightAngle * Math.PI) / 180;
  const x1 = 50 - Math.cos(rad) * 55;
  const y1 = 50 - Math.sin(rad) * 55;
  const x2 = 50 + Math.cos(rad) * 55;
  const y2 = 50 + Math.sin(rad) * 55;

  if (config.substrate === 'holo_chrome') {
    return (
      <linearGradient id={id} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
        <stop offset="0%" stopColor="#6D8A96" />
        <stop offset="18%" stopColor="#D8F8F0" />
        <stop offset="36%" stopColor="#7DE2B8" />
        <stop offset="54%" stopColor="#FFFFFF" />
        <stop offset="72%" stopColor="#86B4D8" />
        <stop offset="88%" stopColor="#D6ECE6" />
        <stop offset="100%" stopColor="#667A89" />
      </linearGradient>
    );
  }

  if (config.substrate === 'brushed_chrome') {
    return (
      <linearGradient id={id} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
        <stop offset="0%" stopColor="#5D6774" />
        <stop offset="28%" stopColor="#B8C3CF" />
        <stop offset="50%" stopColor="#DCE4EC" />
        <stop offset="74%" stopColor="#7C8794" />
        <stop offset="100%" stopColor="#B6C1CD" />
      </linearGradient>
    );
  }

  // Mirror Chrome (classic high-contrast liquid-silver reflection)
  return (
    <linearGradient id={id} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}>
      <stop offset="0%" stopColor="#5B6673" />
      <stop offset="16%" stopColor="#EEF4FA" />
      <stop offset="32%" stopColor="#6E7A89" />
      <stop offset="50%" stopColor="#FFFFFF" />
      <stop offset="68%" stopColor="#818E9E" />
      <stop offset="84%" stopColor="#E4ECF4" />
      <stop offset="100%" stopColor="#4F5965" />
    </linearGradient>
  );
}

export const SledPreviewCanvas: React.FC<SledPreviewCanvasProps> = ({
  config,
  cameraAngle,
  onCameraAngleChange,
  selectedPanelId,
  onSelectPanel,
  onQuickExportPanel,
}) => {
  const allPanels = useMemo(() => getGen4Panels(config.trackLength), [config.trackLength]);
  const activePanels = useMemo(
    () => filterPanelsByCoverage(allPanels, config.coverageKit),
    [allPanels, config.coverageKit]
  );

  const panelById = useMemo(() => {
    const map = new Map<string, Gen4PanelSpec>();
    activePanels.forEach((p) => map.set(p.id, p));
    return map;
  }, [activePanels]);

  const selectedPanel = selectedPanelId ? panelById.get(selectedPanelId) || null : null;

  const tunnelScaleX =
    config.trackLength === '146' ? 0.9 : config.trackLength === '165' ? 1.09 : 1.0;

  // Laminate sheen opacity
  const laminateGlossOpacity =
    config.overlaminate === 'gloss_laminate'
      ? 0.28
      : config.overlaminate === 'satin_laminate'
      ? 0.14
      : 0.06;

  const isRight = cameraAngle === 'right_profile';
  const sideUpperPanel = panelById.get(isRight ? 'side_upper_right' : 'side_upper_left');
  const sideLowerPanel = panelById.get(isRight ? 'side_lower_right' : 'side_lower_left');
  const tunnelSidePanel = panelById.get(isRight ? 'tunnel_side_right' : 'tunnel_side_left');
  const aArmPanel = panelById.get(isRight ? 'a_arm_right' : 'a_arm_left');
  const handguardPanel = panelById.get(isRight ? 'handguard_right' : 'handguard_left');
  const hoodPanel = panelById.get('hood_center');
  const nosePanel = panelById.get('nose_bumper');
  const consolePanel = panelById.get('console_tank');
  const tunnelTopPanel = panelById.get('tunnel_top');
  const shieldPanel = panelById.get('windshield_accent');

  return (
    <div className="flex flex-col h-full bg-[#0E1116] relative select-none">
      {/* Studio Viewport Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 border-b border-[#1E242E] bg-[#11141B]">
        <div className="flex items-center gap-3 text-xs text-[#94A0B4]">
          <span className="font-medium text-[#E8EDF5]">2017 Ski-Doo Summit SP 850 E-TEC</span>
          <span aria-hidden="true">·</span>
          <span>REV Gen4 Narrow</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#E8EDF5]">{config.trackLength}&quot; Track</span>
        </div>

        {/* Camera Angle Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-[#0B0D10] border border-[#1F2530] rounded-lg">
          {(
            [
              { id: 'left_profile', label: 'Left Profile' },
              { id: 'right_profile', label: 'Right Profile' },
              { id: 'top_hood', label: 'Top & Hood' },
            ] as { id: SledCameraAngle; label: string }[]
          ).map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => onCameraAngleChange(cam.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cameraAngle === cam.id
                  ? 'bg-[#1D232E] text-[#E8EDF5]'
                  : 'text-[#8995A8] hover:text-[#E8EDF5]'
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Sled Viewport */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden p-4 lg:p-8">
        {/* Subtle Alpine Studio Floor Grid & Backdrop Glow */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 42%, rgba(57, 255, 20, 0.06) 0%, rgba(14, 17, 22, 0) 58%), linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 48px 48px, 48px 48px',
          }}
        />

        {cameraAngle !== 'top_hood' ? (
          /* ================= SIDE PROFILE VIEW (LEFT OR RIGHT) ================= */
          <svg
            viewBox="0 0 1160 540"
            className="w-full max-w-[1080px] h-auto max-h-[560px] drop-shadow-[0_28px_45px_rgba(0,0,0,0.75)] relative z-10"
            role="img"
            aria-label={`2017 Ski-Doo Summit SP REV Gen4 ${isRight ? 'Right' : 'Left'} Side Profile Wrap Preview`}
          >
            <defs>
              <ChromeGradientDef id="sledChromeGrad" config={config} />
              <linearGradient id="studioFloorShadow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0" />
                <stop offset="18%" stopColor="#000000" stopOpacity="0.65" />
                <stop offset="82%" stopColor="#000000" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="laminateSweep" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={laminateGlossOpacity} />
                <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="56%" stopColor="#FFFFFF" stopOpacity={laminateGlossOpacity * 0.7} />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id="metalRail" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#465060" />
                <stop offset="50%" stopColor="#20252E" />
                <stop offset="100%" stopColor="#12161C" />
              </linearGradient>
              <linearGradient id="headlightGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E6F4FF" />
                <stop offset="55%" stopColor="#94B8D8" />
                <stop offset="100%" stopColor="#3B4D61" />
              </linearGradient>

              {/* Clip paths matching the real panel geometry */}
              {sideUpperPanel && (
                <clipPath id="previewClipSideUpper">
                  <path
                    d={`${pointsToRoundedSvgPath(sideUpperPanel.outline, 4)} ${
                      sideUpperPanel.cutouts
                        ?.map((c) => pointsToRoundedSvgPath(c, 3))
                        .join(' ') || ''
                    }`}
                    clipRule="evenodd"
                  />
                </clipPath>
              )}
              {sideLowerPanel && (
                <clipPath id="previewClipSideLower">
                  <path d={pointsToRoundedSvgPath(sideLowerPanel.outline, 4)} />
                </clipPath>
              )}
              {tunnelSidePanel && (
                <clipPath id="previewClipTunnelSide">
                  <path d={pointsToRoundedSvgPath(tunnelSidePanel.outline, 4)} />
                </clipPath>
              )}
              {aArmPanel && (
                <clipPath id="previewClipAArm">
                  <path d={pointsToRoundedSvgPath(aArmPanel.outline, 3)} />
                </clipPath>
              )}
              {handguardPanel && (
                <clipPath id="previewClipHandguard">
                  <path d={pointsToRoundedSvgPath(handguardPanel.outline, 3)} />
                </clipPath>
              )}
            </defs>

            {/* Ground Shadow */}
            <ellipse cx="585" cy="486" rx="495" ry="18" fill="url(#studioFloorShadow)" />

            {/* Flip entire sled assembly horizontally when viewing Right Profile */}
            <g transform={isRight ? 'translate(1160, 0) scale(-1, 1)' : undefined}>
              {/* ===== 1. REAR TRACK, POWDERMAX 3" LUGS & TMOTION SKID SUSPENSION ===== */}
              <g transform={`translate(${540 - (tunnelScaleX - 1) * 200}, 0)`}>
                {/* Deep-lug PowderMax rubber track outer loop */}
                <path
                  d={`M 48 338 L ${468 * tunnelScaleX} 352 Q ${505 * tunnelScaleX} 364 ${492 * tunnelScaleX} 418 Q ${478 * tunnelScaleX} 458 ${438 * tunnelScaleX} 462 L 62 462 Q 16 458 14 410 Q 12 356 48 338 Z`}
                  fill="#0F1114"
                  stroke="#20242C"
                  strokeWidth="6"
                />
                {/* Aggressive 3.0" mountain track paddles/lugs */}
                {Array.from({ length: 18 }).map((_, i) => {
                  const lx = 55 + i * ((395 * tunnelScaleX) / 17);
                  return (
                    <rect
                      key={`lug-${i}`}
                      x={lx}
                      y={460}
                      width="11"
                      height="15"
                      rx="2"
                      fill="#15181E"
                      stroke="#262C36"
                      strokeWidth="1"
                    />
                  );
                })}
                {/* Inner track dark cavity */}
                <path
                  d={`M 68 358 L ${446 * tunnelScaleX} 368 Q ${472 * tunnelScaleX} 376 ${464 * tunnelScaleX} 414 Q ${454 * tunnelScaleX} 440 ${424 * tunnelScaleX} 442 L 76 442 Q 44 438 42 404 Q 42 368 68 358 Z`}
                  fill="#090B0E"
                />
                {/* tMotion Aluminum Slide Rails */}
                <path
                  d={`M 74 422 L ${442 * tunnelScaleX} 422 L ${452 * tunnelScaleX} 434 L 66 434 Z`}
                  fill="url(#metalRail)"
                  stroke="#4A5566"
                  strokeWidth="1.2"
                />
                {/* Suspension Arms & KYB Rear Shock */}
                <line x1="125" y1="358" x2="178" y2="424" stroke="#2D3542" strokeWidth="10" strokeLinecap="round" />
                <line x1="185" y1="422" x2="295" y2="372" stroke={config.neonAccentColor} strokeWidth="6" strokeLinecap="round" opacity="0.85" />
                <line x1="330" y1="362" x2={375 * tunnelScaleX} y2="424" stroke="#2D3542" strokeWidth="10" strokeLinecap="round" />
                {/* Bogie / Idler Wheels */}
                {[92, 232, 345, 444 * tunnelScaleX].map((wx, idx) => (
                  <g key={`wheel-${idx}`}>
                    <circle cx={wx} cy={idx === 3 ? 412 : 426} r={idx === 3 ? 21 : 13} fill="#171B22" stroke="#394354" strokeWidth="2.5" />
                    <circle cx={wx} cy={idx === 3 ? 412 : 426} r={idx === 3 ? 7 : 4} fill="#505C70" />
                  </g>
                ))}
                {/* Rear Snowflap */}
                <path
                  d={`M ${482 * tunnelScaleX} 296 L ${512 * tunnelScaleX} 298 L ${524 * tunnelScaleX} 436 L ${496 * tunnelScaleX} 438 Z`}
                  fill="#12151B"
                  stroke="#28303D"
                  strokeWidth="2"
                />
                {/* Rear Mountain Grab Bumper */}
                <path
                  d={`M ${448 * tunnelScaleX} 262 L ${522 * tunnelScaleX} 264 Q ${534 * tunnelScaleX} 265 ${534 * tunnelScaleX} 276 L ${522 * tunnelScaleX} 294 L ${472 * tunnelScaleX} 294`}
                  fill="none"
                  stroke="#2C3340"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* ===== 2. FRONT PILOT DS 3 SKI & RAS 3 NARROW SUSPENSION ===== */}
              <g>
                {/* Pilot DS 3 Deep-Snow Mountain Ski */}
                <path
                  d="M 52 442 Q 95 456 150 458 L 336 458 Q 360 458 370 448 L 368 468 Q 354 478 326 478 L 138 478 Q 84 476 48 456 Q 38 446 46 438 Z"
                  fill="#161A21"
                  stroke="#323A47"
                  strokeWidth="2"
                />
                {/* Ski Loop (Neon Green or Chrome Accent) */}
                <path
                  d="M 62 440 Q 62 396 108 398 Q 140 400 148 456"
                  fill="none"
                  stroke={config.neonAccentColor}
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                {/* Ski Spindle Leg */}
                <path
                  d="M 224 318 L 204 446 L 228 450 L 248 322 Z"
                  fill="#232A34"
                  stroke="#444F61"
                  strokeWidth="1.5"
                />
                {/* Lower A-Arm */}
                <line x1="226" y1="418" x2="365" y2="386" stroke="#222833" strokeWidth="11" strokeLinecap="round" />
                {/* Front Coil-Over HPG Plus Shock */}
                <line x1="242" y1="398" x2="306" y2="275" stroke="#525D6E" strokeWidth="10" strokeLinecap="round" />
                {/* Shock Coil Spring Rings */}
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const sx = 250 + i * 9;
                  const sy = 382 - i * 17;
                  return (
                    <line
                      key={`coil-${i}`}
                      x1={sx - 9}
                      y1={sy - 4}
                      x2={sx + 9}
                      y2={sy + 4}
                      stroke={config.neonAccentColor}
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                  );
                })}
                {/* Upper A-Arm (Wrappable in Pro Mountain Kit) */}
                <g
                  onClick={() => aArmPanel && onSelectPanel(aArmPanel.id)}
                  className={aArmPanel ? 'cursor-pointer' : undefined}
                >
                  <path
                    d="M 232 344 L 352 320 L 356 336 L 236 360 Z"
                    fill="#1B212B"
                    stroke={selectedPanelId === aArmPanel?.id ? config.neonAccentColor : '#384254'}
                    strokeWidth={selectedPanelId === aArmPanel?.id ? 2.5 : 1.5}
                  />
                  {aArmPanel && (
                    <g transform="translate(230, 342) rotate(-11.5) scale(0.355, 0.25)">
                      <RenderPanelArtInsideClip
                        panel={aArmPanel}
                        config={config}
                        chromeGradId="sledChromeGrad"
                        clipId="previewClipAArm"
                      />
                    </g>
                  )}
                </g>
              </g>

              {/* ===== 3. CHASSIS FRAME, RUNNING BOARDS, SEAT & HANDLEBARS ===== */}
              <g>
                {/* Cast Aluminum Bulkhead & Extruded Running Board */}
                <path
                  d={`M 340 374 L 542 356 L ${985 * tunnelScaleX + (1 - tunnelScaleX) * 540} 302 L ${982 * tunnelScaleX + (1 - tunnelScaleX) * 540} 322 L 548 378 L 348 396 Z`}
                  fill="#1A2029"
                  stroke="#364050"
                  strokeWidth="2"
                />
                {/* REV Gen4 Narrow Mountain Seat */}
                <path
                  d="M 488 228 Q 548 242 632 240 L 748 232 Q 778 232 786 254 L 774 282 L 500 286 Z"
                  fill="#14171D"
                  stroke="#2B3340"
                  strokeWidth="2"
                />
                {/* Seat Stitch Accent Line */}
                <path
                  d="M 508 244 Q 608 256 756 246"
                  fill="none"
                  stroke={config.neonAccentColor}
                  strokeWidth="1.6"
                  strokeDasharray="6 4"
                  opacity="0.7"
                />
                {/* Steering Post, Mountain Riser & Handlebar */}
                <line x1="428" y1="205" x2="462" y2="106" stroke="#2B323F" strokeWidth="11" strokeLinecap="round" />
                {/* Handlebar Grip & Mountain Grab Strap */}
                <path
                  d="M 442 104 Q 464 82 488 104"
                  fill="none"
                  stroke="#3A4454"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle cx="464" cy="104" r="10" fill="#181D25" stroke="#4D596D" strokeWidth="2.5" />
                {/* Handguard Wrap Piece (Pro Mountain Kit) */}
                <g
                  onClick={() => handguardPanel && onSelectPanel(handguardPanel.id)}
                  className={handguardPanel ? 'cursor-pointer' : undefined}
                >
                  <path
                    d="M 412 100 L 456 90 L 464 114 L 418 122 Z"
                    fill="#161A21"
                    stroke={selectedPanelId === handguardPanel?.id ? config.neonAccentColor : '#384355'}
                    strokeWidth={selectedPanelId === handguardPanel?.id ? 2.2 : 1.4}
                  />
                  {handguardPanel && (
                    <g transform="translate(410, 91) scale(0.275, 0.29)">
                      <RenderPanelArtInsideClip
                        panel={handguardPanel}
                        config={config}
                        chromeGradId="sledChromeGrad"
                        clipId="previewClipHandguard"
                      />
                    </g>
                  )}
                </g>

                {/* Low-Profile Mountain Windshield */}
                <path
                  d="M 326 184 Q 378 148 430 144 L 444 172 L 352 198 Z"
                  fill="#0D1117"
                  fillOpacity="0.86"
                  stroke="#364152"
                  strokeWidth="2"
                />
                {/* Aggressive Gen4 Sculpted Nose & Headlight Housing */}
                <path
                  d="M 192 262 L 266 204 L 356 178 L 434 176 L 446 218 L 296 296 L 198 286 Z"
                  fill="#13171E"
                  stroke="#2B3340"
                  strokeWidth="2"
                />
                {/* Gen4 Twin Slanted Headlight Lens */}
                <polygon
                  points="212,248 284,208 298,224 228,262"
                  fill="url(#headlightGlow)"
                  stroke="#607892"
                  strokeWidth="1.5"
                />
                {/* Front Mountain Bumper */}
                <path
                  d="M 192 276 L 154 294 Q 144 300 152 310 L 208 326"
                  fill="none"
                  stroke="#252C38"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* ===== 4. WRAPPED BODY PANELS (LIVE GEN4 VECTOR ARTWORK) ===== */}

              {/* A. TUNNEL SIDE PANEL (146" / 154" / 165") */}
              <g
                onClick={() => tunnelSidePanel && onSelectPanel(tunnelSidePanel.id)}
                className={tunnelSidePanel ? 'cursor-pointer' : undefined}
              >
                {/* Raw extruded aluminum tunnel substrate when tunnel kit is not active */}
                <path
                  d={`M 552 280 L ${1010 * tunnelScaleX + (1 - tunnelScaleX) * 552} 254 L ${1022 * tunnelScaleX + (1 - tunnelScaleX) * 552} 304 L 552 356 Z`}
                  fill="#232A35"
                  stroke="#3C4759"
                  strokeWidth="1.8"
                />
                {tunnelSidePanel && (
                  <g
                    transform={`translate(550, 276) rotate(-3.2) scale(${(470 * tunnelScaleX) / tunnelSidePanel.widthMm}, ${68 / tunnelSidePanel.heightMm})`}
                  >
                    <RenderPanelArtInsideClip
                      panel={tunnelSidePanel}
                      config={config}
                      chromeGradId="sledChromeGrad"
                      clipId="previewClipTunnelSide"
                    />
                    <path
                      d={pointsToRoundedSvgPath(tunnelSidePanel.outline, 4)}
                      fill="url(#laminateSweep)"
                      stroke={selectedPanelId === tunnelSidePanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.16)'}
                      strokeWidth={selectedPanelId === tunnelSidePanel.id ? 6 : 2}
                    />
                  </g>
                )}
              </g>

              {/* B. LOWER BELLY PAN / CHIN FAIRING */}
              {sideLowerPanel && (
                <g
                  onClick={() => onSelectPanel(sideLowerPanel.id)}
                  className="cursor-pointer"
                  transform={`translate(254, 304) rotate(5.5) scale(${250 / sideLowerPanel.widthMm}, ${76 / sideLowerPanel.heightMm})`}
                >
                  <RenderPanelArtInsideClip
                    panel={sideLowerPanel}
                    config={config}
                    chromeGradId="sledChromeGrad"
                    clipId="previewClipSideLower"
                  />
                  <path
                    d={pointsToRoundedSvgPath(sideLowerPanel.outline, 4)}
                    fill="url(#laminateSweep)"
                    stroke={selectedPanelId === sideLowerPanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.15)'}
                    strokeWidth={selectedPanelId === sideLowerPanel.id ? 7 : 2.2}
                  />
                </g>
              )}

              {/* C. PRIMARY GEN4 UPPER SIDE PANEL (CHEEK) */}
              {sideUpperPanel && (
                <g
                  onClick={() => onSelectPanel(sideUpperPanel.id)}
                  className="cursor-pointer"
                  transform={`translate(216, 178) rotate(-2.5) scale(${352 / sideUpperPanel.widthMm}, ${182 / sideUpperPanel.heightMm})`}
                >
                  {/* Dark recessed vent backing behind panel cutouts */}
                  {sideUpperPanel.cutouts?.map((c, idx) => (
                    <path
                      key={`vent-bg-${idx}`}
                      d={pointsToRoundedSvgPath(c, 3)}
                      fill="#090B0E"
                      stroke="#2B3340"
                      strokeWidth="3"
                    />
                  ))}
                  <RenderPanelArtInsideClip
                    panel={sideUpperPanel}
                    config={config}
                    chromeGradId="sledChromeGrad"
                    clipId="previewClipSideUpper"
                  />
                  {/* Overlaminate curved specular sheen + selection highlight */}
                  <path
                    d={pointsToRoundedSvgPath(sideUpperPanel.outline, 4)}
                    fill="url(#laminateSweep)"
                    stroke={selectedPanelId === sideUpperPanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.2)'}
                    strokeWidth={selectedPanelId === sideUpperPanel.id ? 7 : 2.2}
                  />
                </g>
              )}
            </g>
          </svg>
        ) : (
          /* ================= TOP / OVERHEAD HOOD & TUNNEL VIEW ================= */
          <svg
            viewBox="0 0 1160 520"
            className="w-full max-w-[1060px] h-auto max-h-[540px] drop-shadow-[0_24px_40px_rgba(0,0,0,0.75)] relative z-10"
            role="img"
            aria-label="2017 Ski-Doo Summit SP REV Gen4 Top Overhead Wrap Preview"
          >
            <defs>
              <ChromeGradientDef id="topChromeGrad" config={config} />
              <linearGradient id="topLaminateSweep" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={laminateGlossOpacity} />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
              </linearGradient>

              {hoodPanel && (
                <clipPath id="topClipHood">
                  <path
                    d={`${pointsToRoundedSvgPath(hoodPanel.outline, 4)} ${
                      hoodPanel.cutouts?.map((c) => pointsToRoundedSvgPath(c, 3)).join(' ') || ''
                    }`}
                    clipRule="evenodd"
                  />
                </clipPath>
              )}
              {nosePanel && (
                <clipPath id="topClipNose">
                  <path d={pointsToRoundedSvgPath(nosePanel.outline, 4)} />
                </clipPath>
              )}
              {consolePanel && (
                <clipPath id="topClipConsole">
                  <path
                    d={`${pointsToRoundedSvgPath(consolePanel.outline, 4)} ${
                      consolePanel.cutouts?.map((c) => pointsToRoundedSvgPath(c, 3)).join(' ') || ''
                    }`}
                    clipRule="evenodd"
                  />
                </clipPath>
              )}
              {tunnelTopPanel && (
                <clipPath id="topClipTunnelTop">
                  <path d={pointsToRoundedSvgPath(tunnelTopPanel.outline, 4)} />
                </clipPath>
              )}
              {shieldPanel && (
                <clipPath id="topClipShield">
                  <path d={pointsToRoundedSvgPath(shieldPanel.outline, 4)} />
                </clipPath>
              )}
            </defs>

            {/* Top-down Ski-Doo Gen4 Narrow Silhouette (Nose on Left, Tunnel on Right) */}
            {/* Left & Right Pilot DS 3 Skis (36" Narrow Mountain Stance) */}
            <rect x="64" y="64" width="290" height="36" rx="16" fill="#151920" stroke="#2F3847" strokeWidth="2" />
            <rect x="64" y="420" width="290" height="36" rx="16" fill="#151920" stroke="#2F3847" strokeWidth="2" />
            {/* Front RAS 3 A-Arms */}
            <line x1="215" y1="98" x2="310" y2="175" stroke="#28303D" strokeWidth="14" strokeLinecap="round" />
            <line x1="215" y1="422" x2="310" y2="345" stroke="#28303D" strokeWidth="14" strokeLinecap="round" />

            {/* Chassis Underbody & Running Boards */}
            <path
              d={`M 162 260 Q 178 158 310 144 L 540 132 L 580 162 L ${995 * tunnelScaleX + (1 - tunnelScaleX) * 580} 168 L ${1010 * tunnelScaleX + (1 - tunnelScaleX) * 580} 260 L ${995 * tunnelScaleX + (1 - tunnelScaleX) * 580} 352 L 580 358 L 540 388 L 310 376 Q 178 362 162 260 Z`}
              fill="#12161D"
              stroke="#2C3544"
              strokeWidth="2.5"
            />

            {/* Nose Cone Wrap (Rotated 90deg so nose points Left) */}
            {nosePanel && (
              <g
                onClick={() => onSelectPanel(nosePanel.id)}
                className="cursor-pointer"
                transform={`translate(174, 344) rotate(-90) scale(${168 / nosePanel.widthMm}, ${82 / nosePanel.heightMm})`}
              >
                <RenderPanelArtInsideClip
                  panel={nosePanel}
                  config={config}
                  chromeGradId="topChromeGrad"
                  clipId="topClipNose"
                />
                <path
                  d={pointsToRoundedSvgPath(nosePanel.outline, 4)}
                  fill="url(#topLaminateSweep)"
                  stroke={selectedPanelId === nosePanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.2)'}
                  strokeWidth={selectedPanelId === nosePanel.id ? 8 : 2}
                />
              </g>
            )}

            {/* Center Hood Wrap */}
            {hoodPanel && (
              <g
                onClick={() => onSelectPanel(hoodPanel.id)}
                className="cursor-pointer"
                transform={`translate(242, 376) rotate(-90) scale(${232 / hoodPanel.widthMm}, ${222 / hoodPanel.heightMm})`}
              >
                {hoodPanel.cutouts?.map((c, idx) => (
                  <path
                    key={`hc-${idx}`}
                    d={pointsToRoundedSvgPath(c, 3)}
                    fill={idx < 2 ? '#8AB2D4' : '#0A0D12'}
                    stroke="#334155"
                    strokeWidth="3"
                  />
                ))}
                <RenderPanelArtInsideClip
                  panel={hoodPanel}
                  config={config}
                  chromeGradId="topChromeGrad"
                  clipId="topClipHood"
                />
                <path
                  d={pointsToRoundedSvgPath(hoodPanel.outline, 4)}
                  fill="url(#topLaminateSweep)"
                  stroke={selectedPanelId === hoodPanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.2)'}
                  strokeWidth={selectedPanelId === hoodPanel.id ? 8 : 2.2}
                />
              </g>
            )}

            {/* Low Windshield Accent */}
            {shieldPanel && (
              <g
                onClick={() => onSelectPanel(shieldPanel.id)}
                className="cursor-pointer"
                transform={`translate(432, 326) rotate(-90) scale(${132 / shieldPanel.widthMm}, ${56 / shieldPanel.heightMm})`}
              >
                <RenderPanelArtInsideClip
                  panel={shieldPanel}
                  config={config}
                  chromeGradId="topChromeGrad"
                  clipId="topClipShield"
                />
                <path
                  d={pointsToRoundedSvgPath(shieldPanel.outline, 4)}
                  fill="url(#topLaminateSweep)"
                  stroke={selectedPanelId === shieldPanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.18)'}
                  strokeWidth={selectedPanelId === shieldPanel.id ? 7 : 2}
                />
              </g>
            )}

            {/* Wide Mountain Handlebars (Top View) */}
            <path
              d="M 488 128 Q 470 260 488 392"
              fill="none"
              stroke="#2D3645"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <rect x="478" y="114" width="16" height="58" rx="6" fill="#171B22" stroke="#475569" strokeWidth="1.5" />
            <rect x="478" y="348" width="16" height="58" rx="6" fill="#171B22" stroke="#475569" strokeWidth="1.5" />

            {/* Console & Fuel Tank Shroud */}
            {consolePanel && (
              <g
                onClick={() => onSelectPanel(consolePanel.id)}
                className="cursor-pointer"
                transform={`translate(495, 328) rotate(-90) scale(${136 / consolePanel.widthMm}, ${172 / consolePanel.heightMm})`}
              >
                {consolePanel.cutouts?.map((c, idx) => (
                  <path
                    key={`cc-${idx}`}
                    d={pointsToRoundedSvgPath(c, 3)}
                    fill="#1D232C"
                    stroke="#475569"
                    strokeWidth="4"
                  />
                ))}
                <RenderPanelArtInsideClip
                  panel={consolePanel}
                  config={config}
                  chromeGradId="topChromeGrad"
                  clipId="topClipConsole"
                />
                <path
                  d={pointsToRoundedSvgPath(consolePanel.outline, 4)}
                  fill="url(#topLaminateSweep)"
                  stroke={selectedPanelId === consolePanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.18)'}
                  strokeWidth={selectedPanelId === consolePanel.id ? 7 : 2}
                />
              </g>
            )}

            {/* Mountain Seat (Top View) */}
            <rect
              x="654"
              y="204"
              width="148"
              height="112"
              rx="22"
              fill="#14181F"
              stroke="#2C3544"
              strokeWidth="2"
            />

            {/* Rear Tunnel Top Deck Wrap */}
            {tunnelTopPanel && (
              <g
                onClick={() => onSelectPanel(tunnelTopPanel.id)}
                className="cursor-pointer"
                transform={`translate(804, 336) rotate(-90) scale(${152 / tunnelTopPanel.widthMm}, ${(214 * tunnelScaleX) / tunnelTopPanel.heightMm})`}
              >
                <RenderPanelArtInsideClip
                  panel={tunnelTopPanel}
                  config={config}
                  chromeGradId="topChromeGrad"
                  clipId="topClipTunnelTop"
                />
                <path
                  d={pointsToRoundedSvgPath(tunnelTopPanel.outline, 4)}
                  fill="url(#topLaminateSweep)"
                  stroke={selectedPanelId === tunnelTopPanel.id ? config.neonAccentColor : 'rgba(255,255,255,0.2)'}
                  strokeWidth={selectedPanelId === tunnelTopPanel.id ? 7 : 2}
                />
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Interactive Panel Inspector Bar */}
      <div className="px-5 py-3 border-t border-[#1E242E] bg-[#11141B] flex flex-wrap items-center justify-between gap-4">
        {selectedPanel ? (
          <>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-mono text-[#39FF14] font-medium">{selectedPanel.code}</span>
              <span className="font-semibold text-[#E8EDF5]">{selectedPanel.name}</span>
              <span className="text-[#697589]" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#94A0B4]">
                {selectedPanel.widthMm} × {selectedPanel.heightMm} mm ({(selectedPanel.widthMm / 25.4).toFixed(1)} × {(selectedPanel.heightMm / 25.4).toFixed(1)} in)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onQuickExportPanel(selectedPanel.id, 'svg')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E8EDF5] bg-[#1B212C] hover:bg-[#242C3A] border border-[#2D3646] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Panel .SVG
              </button>
              <button
                type="button"
                onClick={() => onQuickExportPanel(selectedPanel.id, 'eps')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#090B0E] bg-[#39FF14] hover:bg-[#52FF33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Panel .EPS
              </button>
              <button
                type="button"
                onClick={() => onSelectPanel(null)}
                className="px-2.5 py-1.5 text-xs text-[#8995A8] hover:text-[#E8EDF5] transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between w-full gap-4 text-xs text-[#8995A8]">
            <div className="flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-[#697589]" />
              <span>Click any wrapped body panel on the sled to inspect real dimensions and export individual pieces.</span>
            </div>
            <div className="flex items-center gap-4 font-mono tabular-nums text-[#94A0B4]">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#697589]" />
                {activePanels.length} die-cut pieces
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#697589]" />
                Light {config.lightAngle}°
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
