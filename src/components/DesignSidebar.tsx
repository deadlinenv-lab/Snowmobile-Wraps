import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  MATTE_BASE_SWATCHES,
  NEON_ACCENT_SWATCHES,
  WRAP_PRESETS,
} from '../data/gen4Template';
import {
  CoverageKit,
  MountainStyle,
  OverlaminateFinish,
  TrackLength,
  VinylSubstrate,
  WrapConfig,
} from '../types/wrap';

interface DesignSidebarProps {
  config: WrapConfig;
  onChange: (patch: Partial<WrapConfig>) => void;
  onReset: () => void;
}

export const DesignSidebar: React.FC<DesignSidebarProps> = ({
  config,
  onChange,
  onReset,
}) => {
  return (
    <aside className="w-full lg:w-[330px] shrink-0 bg-[#11141B] border-r border-[#1E242E] flex flex-col h-full overflow-y-auto">
      <div className="p-5 border-b border-[#1E242E] flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold tracking-wide text-[#F1F5F9]">
            Wrap Configurator
          </h2>
          <p className="text-xs text-[#8995A8] mt-0.5">
            2017 Summit SP · Gen4 Narrow
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#94A0B4] hover:text-[#E8EDF5] hover:bg-[#1B212C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Reset to default Lake Tahoe Chrome & Neon configuration"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* 1. Curated Presets */}
        <section>
          <div className="text-xs font-semibold text-[#CBD5E1] mb-2.5">
            Design Presets
          </div>
          <div className="grid grid-cols-2 gap-2">
            {WRAP_PRESETS.map((preset) => {
              const isMatch =
                config.substrate === preset.config.substrate &&
                config.neonAccentColor === preset.config.neonAccentColor &&
                config.mountainStyle === preset.config.mountainStyle;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChange(preset.config)}
                  className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isMatch
                      ? 'bg-[#171D26] border-[#39FF14]/65 text-[#F8FAFC]'
                      : 'bg-[#0D1015] border-[#1F2632] text-[#94A0B4] hover:border-[#323C4E] hover:text-[#E2E8F0]'
                  }`}
                >
                  <div className="text-xs font-semibold leading-snug truncate">
                    {preset.name}
                  </div>
                  <div className="text-[11px] text-[#7A869A] mt-0.5 truncate">
                    {preset.subtitle.split('·')[1]?.trim() || preset.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <hr className="border-[#1E242E]" />

        {/* 2. Chassis Fitment (Victory Templates Gen4 Spec) */}
        <section className="space-y-3.5">
          <div className="text-xs font-semibold text-[#CBD5E1]">
            Gen4 Template Fitment
          </div>

          <div>
            <label className="block text-xs text-[#8995A8] mb-1.5">
              Track &amp; Tunnel Length
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0D10] border border-[#1E242E] rounded-lg">
              {(['146', '154', '165'] as TrackLength[]).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => onChange({ trackLength: len })}
                  className={`py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors cursor-pointer ${
                    config.trackLength === len
                      ? 'bg-[#1D2430] text-[#39FF14]'
                      : 'text-[#8995A8] hover:text-[#E8EDF5]'
                  }`}
                >
                  {len}&quot;
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#8995A8] mb-1.5">
              Kit Coverage Package
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0D10] border border-[#1E242E] rounded-lg">
              {(
                [
                  { id: 'front_body', label: 'Front Only' },
                  { id: 'full_tunnel', label: 'Full + Tunnel' },
                  { id: 'pro_mountain', label: 'Pro 15-Pc' },
                ] as { id: CoverageKit; label: string }[]
              ).map((kit) => (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => onChange({ coverageKit: kit.id })}
                  className={`py-1.5 px-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    config.coverageKit === kit.id
                      ? 'bg-[#1D2430] text-[#E8EDF5]'
                      : 'text-[#8995A8] hover:text-[#E8EDF5]'
                  }`}
                >
                  {kit.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <hr className="border-[#1E242E]" />

        {/* 3. Vinyl Substrate & Overlaminate (ArcticFX Material Engine) */}
        <section className="space-y-3.5">
          <div className="text-xs font-semibold text-[#CBD5E1]">
            Chrome Vinyl &amp; Laminate
          </div>

          <div>
            <label className="block text-xs text-[#8995A8] mb-1.5">
              Base Printable Substrate (17-Mil)
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'mirror_chrome', label: 'Mirror Chrome' },
                  { id: 'brushed_chrome', label: 'Brushed Chrome' },
                  { id: 'holo_chrome', label: 'Holo Chrome' },
                  { id: 'stealth_matte', label: 'Matte Black Vinyl' },
                ] as { id: VinylSubstrate; label: string }[]
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onChange({ substrate: sub.id })}
                  className={`px-2.5 py-2 text-xs font-medium rounded-md border transition-colors text-left cursor-pointer ${
                    config.substrate === sub.id
                      ? 'bg-[#181E28] border-[#39FF14]/65 text-[#F8FAFC]'
                      : 'bg-[#0D1015] border-[#1E242E] text-[#94A0B4] hover:border-[#323C4E]'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#8995A8] mb-1.5">
              Protective Overlaminate Finish
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0D10] border border-[#1E242E] rounded-lg">
              {(
                [
                  { id: 'matte_laminate', label: 'Matte' },
                  { id: 'satin_laminate', label: 'Satin' },
                  { id: 'gloss_laminate', label: 'Gloss' },
                ] as { id: OverlaminateFinish; label: string }[]
              ).map((lam) => (
                <button
                  key={lam.id}
                  type="button"
                  onClick={() => onChange({ overlaminate: lam.id })}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    config.overlaminate === lam.id
                      ? 'bg-[#1D2430] text-[#E8EDF5]'
                      : 'text-[#8995A8] hover:text-[#E8EDF5]'
                  }`}
                >
                  {lam.label}
                </button>
              ))}
            </div>
          </div>

          {/* Studio Light Angle Slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#8995A8]">Chrome Reflection Angle</span>
              <span className="font-mono tabular-nums text-[#E8EDF5]">
                {config.lightAngle}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={config.lightAngle}
              onChange={(e) => onChange({ lightAngle: Number(e.target.value) })}
              className="w-full studio-slider"
              aria-label="Chrome specular reflection angle"
            />
          </div>

          {/* Chrome Knockout Exposure Slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#8995A8]">Exposed Chrome Reveal</span>
              <span className="font-mono tabular-nums text-[#E8EDF5]">
                {Math.round(config.chromeKnockoutRatio * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={85}
              value={Math.round(config.chromeKnockoutRatio * 100)}
              onChange={(e) =>
                onChange({ chromeKnockoutRatio: Number(e.target.value) / 100 })
              }
              className="w-full studio-slider"
              aria-label="Exposed chrome vinyl reveal percentage"
            />
          </div>
        </section>

        <hr className="border-[#1E242E]" />

        {/* 4. Layer Color Swapper */}
        <section className="space-y-3.5">
          <div className="text-xs font-semibold text-[#CBD5E1]">
            Graphic Layer Colors
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-[#8995A8]">Primary Matte Layer</span>
              <span className="font-mono text-[11px] text-[#94A0B4]">
                {config.matteBaseColor.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {MATTE_BASE_SWATCHES.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() =>
                    onChange({
                      matteBaseColor: swatch.hex,
                      secondaryDarkColor: swatch.secondary,
                    })
                  }
                  title={swatch.name}
                  className={`w-8 h-8 rounded-md border-2 transition-transform cursor-pointer ${
                    config.matteBaseColor === swatch.hex
                      ? 'border-[#39FF14] scale-105'
                      : 'border-[#2B3342] hover:border-[#4D5A70]'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
              <label
                className="ml-auto text-[11px] text-[#8995A8] flex items-center gap-1.5 cursor-pointer"
                title="Custom base hex color"
              >
                <span>Custom</span>
                <input
                  type="color"
                  value={config.matteBaseColor}
                  onChange={(e) => onChange({ matteBaseColor: e.target.value })}
                  className="w-6 h-6 rounded border border-[#2B3342] bg-transparent cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-[#8995A8]">Neon Green Accent Layer</span>
              <span className="font-mono text-[11px] text-[#39FF14]">
                {config.neonAccentColor.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {NEON_ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onChange({ neonAccentColor: swatch.hex })}
                  title={swatch.name}
                  className={`w-8 h-8 rounded-md border-2 transition-transform cursor-pointer ${
                    config.neonAccentColor === swatch.hex
                      ? 'border-[#FFFFFF] scale-105'
                      : 'border-[#2B3342] hover:border-[#64748B]'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
              <label
                className="ml-auto text-[11px] text-[#8995A8] flex items-center gap-1.5 cursor-pointer"
                title="Custom neon hex color"
              >
                <span>Custom</span>
                <input
                  type="color"
                  value={config.neonAccentColor}
                  onChange={(e) => onChange({ neonAccentColor: e.target.value })}
                  className="w-6 h-6 rounded border border-[#2B3342] bg-transparent cursor-pointer"
                />
              </label>
            </div>
          </div>
        </section>

        <hr className="border-[#1E242E]" />

        {/* 5. Lake Tahoe Alpine Motif Controls */}
        <section className="space-y-3.5">
          <div className="text-xs font-semibold text-[#CBD5E1]">
            Lake Tahoe Mountain Motif
          </div>

          <div>
            <label className="block text-xs text-[#8995A8] mb-1.5">
              Sierra Ridgeline Geometry
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0D10] border border-[#1E242E] rounded-lg">
              {(
                [
                  { id: 'mt_tallac', label: 'Mt. Tallac' },
                  { id: 'desolation', label: 'Desolation' },
                  { id: 'emerald_bay', label: 'Emerald Bay' },
                ] as { id: MountainStyle; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChange({ mountainStyle: m.id })}
                  className={`py-1.5 px-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    config.mountainStyle === m.id
                      ? 'bg-[#1D2430] text-[#E8EDF5]'
                      : 'text-[#8995A8] hover:text-[#E8EDF5]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="toggle-topo" className="text-xs text-[#CBD5E1] cursor-pointer">
              Lake Tahoe Topo Contours
            </label>
            <input
              id="toggle-topo"
              type="checkbox"
              checked={config.showTahoeTopo}
              onChange={(e) => onChange({ showTahoeTopo: e.target.checked })}
              className="w-4 h-4 accent-[#39FF14] cursor-pointer"
            />
          </div>

          {config.showTahoeTopo && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#8995A8]">Contour Line Intensity</span>
                <span className="font-mono tabular-nums text-[#E8EDF5]">
                  {Math.round(config.topoOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={Math.round(config.topoOpacity * 100)}
                onChange={(e) =>
                  onChange({ topoOpacity: Number(e.target.value) / 100 })
                }
                className="w-full studio-slider"
                aria-label="Lake Tahoe contour line intensity"
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <label htmlFor="toggle-coords" className="text-xs text-[#CBD5E1] cursor-pointer">
              Tahoe GPS Stamp (39.0968° N)
            </label>
            <input
              id="toggle-coords"
              type="checkbox"
              checked={config.showCoordinates}
              onChange={(e) => onChange({ showCoordinates: e.target.checked })}
              className="w-4 h-4 accent-[#39FF14] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div>
              <label
                htmlFor="rider-number"
                className="block text-[11px] text-[#8995A8] mb-1"
              >
                Rider #
              </label>
              <input
                id="rider-number"
                type="text"
                maxLength={4}
                value={config.riderNumber}
                onChange={(e) => onChange({ riderNumber: e.target.value })}
                placeholder="530"
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0B0D10] border border-[#242C38] focus:border-[#39FF14] rounded-md text-[#F1F5F9] outline-none"
              />
            </div>
            <div className="col-span-2">
              <label
                htmlFor="tunnel-badge"
                className="block text-[11px] text-[#8995A8] mb-1"
              >
                Tunnel Graphic Text
              </label>
              <input
                id="tunnel-badge"
                type="text"
                maxLength={18}
                value={config.customBadgeText}
                onChange={(e) => onChange({ customBadgeText: e.target.value })}
                placeholder="TAHOE 6225 FT"
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0B0D10] border border-[#242C38] focus:border-[#39FF14] rounded-md text-[#F1F5F9] outline-none"
              />
            </div>
          </div>
        </section>
      </div>
    </aside>
  );
};
