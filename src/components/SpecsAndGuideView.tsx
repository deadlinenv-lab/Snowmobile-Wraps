import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, Search } from 'lucide-react';
import {
  filterPanelsByCoverage,
  getGen4Panels,
  getMasterSheetDimensions,
  TRACK_TUNNEL_LENGTH_MM,
} from '../data/gen4Template';
import { PanelZone, WrapConfig } from '../types/wrap';

interface SpecsViewProps {
  config: WrapConfig;
  onQuickExportPanel: (panelId: string, format: 'svg' | 'eps') => void;
  onOpenMasterExport: () => void;
}

export const KitSpecsView: React.FC<SpecsViewProps> = ({
  config,
  onQuickExportPanel,
  onOpenMasterExport,
}) => {
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState<PanelZone | 'All'>('All');

  const panels = useMemo(
    () => filterPanelsByCoverage(getGen4Panels(config.trackLength), config.coverageKit),
    [config.trackLength, config.coverageKit]
  );

  const dims = useMemo(() => getMasterSheetDimensions(panels), [panels]);

  const filtered = useMemo(() => {
    return panels.filter((p) => {
      const matchZone = zoneFilter === 'All' || p.zone === zoneFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q);
      return matchZone && matchSearch;
    });
  }, [panels, zoneFilter, search]);

  const totalAreaSqFt = useMemo(() => {
    const mm2 = panels.reduce((sum, p) => sum + p.widthMm * p.heightMm * 0.78, 0);
    return (mm2 / 92903.04).toFixed(1);
  }, [panels]);

  const zones: (PanelZone | 'All')[] = [
    'All',
    'Front / Hood',
    'Side Panels',
    'Console & Tank',
    'Tunnel & Rear',
    'Suspension & Accents',
  ];

  return (
    <div className="h-full overflow-y-auto p-6 lg:p-8 bg-[#0B0D10]">
      <div className="max-w-[1160px] mx-auto space-y-8">
        {/* Header & Key Template Summary */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1E242E]">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#F8FAFC] tracking-wide">
              2017 Ski-Doo Summit SP REV Gen4 Panel Specifications
            </h1>
            <p className="text-sm text-[#94A0B4] mt-1">
              Victory Templates Gen4 Narrow Chassis real-scale bill of materials · +2.0 mm plotter bleed · 3.0 mm rounded corners
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenMasterExport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#090B0E] bg-[#39FF14] hover:bg-[#52FF33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Complete Kit ({panels.length} Pieces)
          </button>
        </div>

        {/* Clean Key Metric Strip (No nested cards, crisp hairline dividers) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-4 border-b border-[#1E242E]">
          <div>
            <div className="text-xs text-[#8995A8]">Chassis Reference</div>
            <div className="text-base font-semibold text-[#F1F5F9] mt-1">
              REV Gen4 Narrow (2017+)
            </div>
            <div className="text-xs text-[#707C91] mt-0.5">
              Summit SP 850 E-TEC
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8995A8]">Active Die-Cut Pieces</div>
            <div className="text-base font-mono tabular-nums font-semibold text-[#F1F5F9] mt-1">
              {panels.length} Vector Panels
            </div>
            <div className="text-xs font-mono tabular-nums text-[#707C91] mt-0.5">
              {totalAreaSqFt} sq ft net chrome vinyl
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8995A8]">Master Print Roll Size</div>
            <div className="text-base font-mono tabular-nums font-semibold text-[#F1F5F9] mt-1">
              {dims.widthMm} × {dims.heightMm} mm
            </div>
            <div className="text-xs font-mono tabular-nums text-[#707C91] mt-0.5">
              {(dims.widthMm / 25.4).toFixed(1)}&quot; × {(dims.heightMm / 25.4).toFixed(1)}&quot; (54&quot; Media)
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8995A8]">Tunnel Track Scaling</div>
            <div className="text-base font-mono tabular-nums font-semibold text-[#39FF14] mt-1">
              {config.trackLength}&quot; ({TRACK_TUNNEL_LENGTH_MM[config.trackLength]} mm)
            </div>
            <div className="text-xs text-[#707C91] mt-0.5">
              1:1 true-to-size cut contour
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#11141B] border border-[#1E242E] rounded-lg">
            {zones.map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoneFilter(z)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  zoneFilter === z
                    ? 'bg-[#1D2430] text-[#F1F5F9]'
                    : 'text-[#8995A8] hover:text-[#E8EDF5]'
                }`}
              >
                {z}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#697589] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter panel code or name..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#11141B] border border-[#242C38] focus:border-[#39FF14] rounded-md text-[#F1F5F9] placeholder-[#697589] outline-none"
            />
          </div>
        </div>

        {/* High-Density Panel Table */}
        <div className="border border-[#1E242E] rounded-lg overflow-hidden bg-[#101319]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E242E] bg-[#141820] text-xs font-medium text-[#8995A8]">
                  <th className="py-3 px-4">Part Code</th>
                  <th className="py-3 px-4">Panel Description</th>
                  <th className="py-3 px-4">Chassis Zone</th>
                  <th className="py-3 px-4 text-right">Width × Height (mm)</th>
                  <th className="py-3 px-4 text-right">Imperial (in)</th>
                  <th className="py-3 px-4 text-right">Vector Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A202B] text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#8995A8]">
                      No panels match your current search filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((panel) => (
                    <tr
                      key={panel.id}
                      className="hover:bg-[#161B24] transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-[#39FF14] font-medium whitespace-nowrap">
                        {panel.code}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#E8EDF5]">{panel.name}</div>
                        <div className="text-[11px] text-[#7A869A] mt-0.5">
                          {panel.notes}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#94A0B4] whitespace-nowrap">
                        {panel.zone}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#E8EDF5] whitespace-nowrap">
                        {panel.widthMm} × {panel.heightMm}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#94A0B4] whitespace-nowrap">
                        {(panel.widthMm / 25.4).toFixed(1)}&quot; × {(panel.heightMm / 25.4).toFixed(1)}&quot;
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onQuickExportPanel(panel.id, 'svg')}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#E8EDF5] bg-[#1A202B] hover:bg-[#242C3A] border border-[#2C3546] rounded transition-colors cursor-pointer"
                          >
                            .SVG
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickExportPanel(panel.id, 'eps')}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#090B0E] bg-[#39FF14] hover:bg-[#52FF33] rounded transition-colors cursor-pointer"
                          >
                            .EPS
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrintGuideView: React.FC<{ config: WrapConfig }> = ({ config }) => {
  return (
    <div className="h-full overflow-y-auto p-6 lg:p-8 bg-[#0B0D10]">
      <div className="max-w-[960px] mx-auto space-y-8">
        <div className="pb-6 border-b border-[#1E242E]">
          <h1 className="font-display text-3xl font-bold text-[#F8FAFC] tracking-wide">
            Chrome Vinyl Print &amp; Installation Production Guide
          </h1>
          <p className="text-sm text-[#94A0B4] mt-1">
            Commercial powersports print-shop workflow modeled after ArcticFX Graphics &amp; Victory Templates standards.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#F1F5F9]">
              01. Chrome Media &amp; Matte Overlaminate Spec
            </h2>
            <p className="text-sm text-[#94A0B4] leading-relaxed">
              To achieve the Lake Tahoe matte black and neon green look on chrome vinyl, print directly onto silver mirror chrome air-release powersports vinyl (such as Substance Icon Chrome or Convex High-Bond Chrome) using an eco-solvent or UV wide-format printer with high-density white underbase behind the neon green ink.
            </p>
            <div className="border-t border-[#1E242E] pt-3 space-y-2 text-xs text-[#CBD5E1]">
              <div className="flex justify-between">
                <span className="text-[#8995A8]">Total Constructed Thickness</span>
                <span className="font-mono tabular-nums">17 mil (5 mil vinyl + 12 mil laminate)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8995A8]">Adhesive System</span>
                <span className="font-mono">Ultra-Aggressive LSE Air-Release (FLO)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8995A8]">Recommended Overlaminate</span>
                <span className="font-mono">
                  {config.overlaminate === 'matte_laminate'
                    ? '12-Mil Matte Powersports Laminate'
                    : config.overlaminate === 'gloss_laminate'
                    ? '12-Mil High-Gloss Crystal Laminate'
                    : '12-Mil Satin UV Laminate'}
                </span>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#F1F5F9]">
              02. RIP Software &amp; CutContour Setup
            </h2>
            <p className="text-sm text-[#94A0B4] leading-relaxed">
              The exported <span className="font-mono text-[#E8EDF5]">.EPS</span> file embeds a dedicated PostScript Level 3 separation named <span className="font-mono text-[#FF77C6]">CutContour</span> (<span className="font-mono">0% C / 100% M / 0% Y / 0% K</span>, <span className="font-mono">0.25 pt</span> stroke). Roland VersaWorks, Mimaki RasterLink, and Onyx RIP automatically detect these vector paths for contour plotting.
            </p>
            <div className="border-t border-[#1E242E] pt-3 space-y-2 text-xs text-[#CBD5E1]">
              <div className="flex justify-between">
                <span className="text-[#8995A8]">Chrome Knockout Areas</span>
                <span className="font-mono">Enable &quot;Chrome Knockout&quot; on export</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8995A8]">Plotter Blade Spec</span>
                <span className="font-mono tabular-nums">60° Carbide Blade · 280–340g Force</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8995A8]">Bleed Margin</span>
                <span className="font-mono tabular-nums">+2.0 mm perimeter expansion</span>
              </div>
            </div>
          </section>
        </div>

        <hr className="border-[#1E242E]" />

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#F1F5F9]">
            03. 2017 REV Gen4 Plastic Preparation &amp; Dry Install
          </h2>
          <div className="grid sm:grid-cols-3 gap-6 text-sm text-[#94A0B4] leading-relaxed">
            <div>
              <div className="text-xs font-semibold text-[#E8EDF5] mb-1.5">
                Degrease &amp; Flame-Prep Plastics
              </div>
              <p>
                Strip OEM decals, wash the Gen4 polypropylene side panels with hot soapy water, wipe twice with 99% isopropyl alcohol, and warm the shop to 68–74°F so the LSE adhesive bonds cleanly to textured snow plastics.
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#E8EDF5] mb-1.5">
                Align Vent &amp; Headlight Cutouts First
              </div>
              <p>
                Dry-fit each piece using masking tape hinges. Anchor the Gen4 side cheek panels around the forward triangular intake louver first, then squeegee outward with a felt-edged tool using light heat (110°F) over compound curves.
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#E8EDF5] mb-1.5">
                Post-Heat &amp; 24-Hour Cure
              </div>
              <p>
                Post-heat all edges, tunnel rivets, and louvers to 180°F with an infrared thermometer, re-seal edges firmly with a gloved thumb, and let the sled cure indoors for 24 hours before riding in sub-zero Sierra snow.
              </p>
            </div>
          </div>
        </section>

        <hr className="border-[#1E242E]" />

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-[#F1F5F9]">
            04. Template &amp; Industry References
          </h2>
          <p className="text-sm text-[#94A0B4]">
            If you are purchasing OEM-verified physical CAD cut files for production verification or ordering a factory-printed kit, refer directly to these industry sources:
          </p>
          <div className="flex flex-wrap gap-6 pt-1 text-sm">
            <a
              href="https://victorytemplates.com/snowmobile-templates/ski-doo-snowmobile-templates/ski-doo-summit-graphics-templates/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#39FF14] hover:underline"
            >
              Victory Templates — Ski-Doo Summit Gen4 Templates
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.arcticfxgraphics.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#39FF14] hover:underline"
            >
              ArcticFX Graphics — SledWrapR Studio Reference
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
