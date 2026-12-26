import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import { filterPanelsByCoverage, getGen4Panels } from '../data/gen4Template';
import { ExportOptions, WrapConfig } from '../types/wrap';
import {
  generateVectorEPS,
  generateVectorSVG,
  getExportMetadata,
  triggerFileDownload,
} from '../utils/vectorExporter';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: WrapConfig;
  initialScope?: string;
  initialFormat?: 'svg' | 'eps';
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  config,
  initialScope = 'master',
  initialFormat = 'eps',
}) => {
  const [options, setOptions] = useState<ExportOptions>({
    format: initialFormat,
    scope: initialScope,
    includeCutContour: true,
    includeBleed2mm: true,
    includeRegistrationMarks: true,
    chromeAsKnockoutWhite: false,
    includeMetadataLegend: true,
  });

  const [downloadedBanner, setDownloadedBanner] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const panels = useMemo(
    () => filterPanelsByCoverage(getGen4Panels(config.trackLength), config.coverageKit),
    [config.trackLength, config.coverageKit]
  );

  const meta = useMemo(() => getExportMetadata(config, options), [config, options]);

  const generatedPayload = useMemo(() => {
    if (!isOpen) return '';
    return options.format === 'svg'
      ? generateVectorSVG(config, options)
      : generateVectorEPS(config, options);
  }, [isOpen, config, options]);

  const sizeKb = useMemo(() => {
    return (new Blob([generatedPayload]).size / 1024).toFixed(1);
  }, [generatedPayload]);

  const previewLines = useMemo(() => {
    const lines = generatedPayload.split('\n');
    return lines.slice(0, 26).join('\n') + `\n... (${lines.length} total vector lines)`;
  }, [generatedPayload]);

  if (!isOpen) return null;

  const handleDownload = (formatOverride?: 'svg' | 'eps') => {
    const fmt = formatOverride || options.format;
    const effectiveOptions = { ...options, format: fmt };
    const content =
      fmt === 'svg'
        ? generateVectorSVG(config, effectiveOptions)
        : generateVectorEPS(config, effectiveOptions);
    const fileMeta = getExportMetadata(config, effectiveOptions);
    triggerFileDownload(content, fileMeta.filename, fmt);
    setDownloadedBanner(`Downloaded ${fileMeta.filename}`);
    setTimeout(() => setDownloadedBanner(null), 4000);
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(generatedPayload);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-[740px] bg-[#11141B] border border-[#252D3B] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E242E] flex items-center justify-between gap-4">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-2xl font-bold text-[#F8FAFC] tracking-wide"
            >
              Export Production Vector File (.SVG / .EPS)
            </h2>
            <p className="text-xs text-[#8995A8] mt-0.5">
              1:1 real millimeter scale · 2017 Ski-Doo Summit SP REV Gen4 ({config.trackLength}&quot;)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dialog"
            className="p-2 text-[#8995A8] hover:text-[#F1F5F9] hover:bg-[#1B212C] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Format & Scope Row */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-2">
                Vector File Format
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B0D10] border border-[#1E242E] rounded-lg">
                <button
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, format: 'eps' }))}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    options.format === 'eps'
                      ? 'bg-[#1D2430] text-[#39FF14]'
                      : 'text-[#8995A8] hover:text-[#E8EDF5]'
                  }`}
                >
                  .EPS (PostScript RIP)
                </button>
                <button
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, format: 'svg' }))}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    options.format === 'svg'
                      ? 'bg-[#1D2430] text-[#39FF14]'
                      : 'text-[#8995A8] hover:text-[#E8EDF5]'
                  }`}
                >
                  .SVG (Layered Vector)
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="export-scope-select"
                className="block text-xs font-medium text-[#CBD5E1] mb-2"
              >
                Export Scope
              </label>
              <select
                id="export-scope-select"
                value={options.scope}
                onChange={(e) => setOptions((o) => ({ ...o, scope: e.target.value }))}
                className="w-full px-3 py-2.5 text-xs bg-[#0B0D10] border border-[#242C38] focus:border-[#39FF14] rounded-lg text-[#F1F5F9] outline-none cursor-pointer"
              >
                <option value="master">
                  Full Master Print Sheet ({panels.length} Gen4 Pieces)
                </option>
                {panels.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name} ({p.widthMm}×{p.heightMm} mm)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Plotter & Prepress Options */}
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {[
              {
                key: 'includeCutContour' as const,
                title: 'Embed CutContour Spot Path',
                desc: 'Magenta #EC008C 0.25pt plotter cut line with 3mm rounded corners',
              },
              {
                key: 'includeBleed2mm' as const,
                title: 'Expand +2.0 mm Perimeter Bleed',
                desc: 'Extends artwork 2mm past die-cut edges per Victory Templates spec',
              },
              {
                key: 'includeRegistrationMarks' as const,
                title: 'Optical Crop Marks & 100mm Bar',
                desc: 'Corner registration targets + true-scale 100mm verification bar',
              },
              {
                key: 'chromeAsKnockoutWhite' as const,
                title: 'Chrome Knockout Separation',
                desc: 'Renders unprinted mirror-chrome zones as pure white/knockout for RIP',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-3 p-3 rounded-lg bg-[#0D1015] border border-[#1E242E] hover:border-[#2C3647] cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={options[item.key]}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, [item.key]: e.target.checked }))
                  }
                  className="mt-0.5 w-4 h-4 accent-[#39FF14] cursor-pointer"
                />
                <div>
                  <div className="text-xs font-medium text-[#E8EDF5]">{item.title}</div>
                  <div className="text-[11px] text-[#7A869A] mt-0.5 leading-snug">
                    {item.desc}
                  </div>
                </div>
              </label>
            ))}
          </div>

          {/* Output Spec Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-lg bg-[#0B0D10] border border-[#1E242E] text-xs">
            <div className="font-mono text-[#E8EDF5] truncate max-w-[380px]" title={meta.filename}>
              {meta.filename}
            </div>
            <div className="flex items-center gap-3 font-mono tabular-nums text-[#94A0B4]">
              <span>
                {meta.widthMm} × {meta.heightMm} mm ({meta.widthIn}&quot; × {meta.heightIn}&quot;)
              </span>
              <span aria-hidden="true">·</span>
              <span>{sizeKb} KB</span>
            </div>
          </div>

          {/* Live Vector Code Inspection Window */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#94A0B4]">
                <FileCode2 className="w-3.5 h-3.5" />
                Generated {options.format.toUpperCase()} Vector Header Preview
              </div>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="inline-flex items-center gap-1 text-xs text-[#94A0B4] hover:text-[#E8EDF5] cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#39FF14]" />
                    <span className="text-[#39FF14]">Copied Full File</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Full Source</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 rounded-lg bg-[#080A0D] border border-[#1D232E] text-[11px] font-mono text-[#94A0B4] overflow-x-auto max-h-40 leading-relaxed">
              {previewLines}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#1E242E] bg-[#0D1015] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#39FF14] font-medium min-h-[16px]">
            {downloadedBanner || ''}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleDownload('svg')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#E8EDF5] bg-[#1A202B] hover:bg-[#242C3A] border border-[#2F384A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download .SVG
            </button>
            <button
              type="button"
              onClick={() => handleDownload('eps')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#090B0E] bg-[#39FF14] hover:bg-[#52FF33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download .EPS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
