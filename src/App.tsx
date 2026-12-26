import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { DEFAULT_WRAP_CONFIG } from './data/gen4Template';
import { SledCameraAngle, StudioTab, WrapConfig } from './types/wrap';
import { DesignSidebar } from './components/DesignSidebar';
import { SledPreviewCanvas } from './components/SledPreviewCanvas';
import { DieCutSheetCanvas } from './components/DieCutSheetCanvas';
import { KitSpecsView, PrintGuideView } from './components/SpecsAndGuideView';
import { ExportModal } from './components/ExportModal';
import {
  generateVectorEPS,
  generateVectorSVG,
  getExportMetadata,
  triggerFileDownload,
} from './utils/vectorExporter';

const STORAGE_KEY = 'tahoewrap_gen4_config_v1';

function loadSavedConfig(): WrapConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WRAP_CONFIG;
    return { ...DEFAULT_WRAP_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_WRAP_CONFIG;
  }
}

export default function App() {
  const [config, setConfig] = useState<WrapConfig>(loadSavedConfig);
  const [activeTab, setActiveTab] = useState<StudioTab>('sled');
  const [cameraAngle, setCameraAngle] = useState<SledCameraAngle>('left_profile');
  const [selectedPanelId, setSelectedPanelId] = useState<string | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [config]);

  const handleConfigChange = (patch: Partial<WrapConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_WRAP_CONFIG);
    setSelectedPanelId(null);
  };

  const handleQuickExportPanel = (panelId: string, format: 'svg' | 'eps') => {
    const opts = {
      format,
      scope: panelId,
      includeCutContour: true,
      includeBleed2mm: true,
      includeRegistrationMarks: true,
      chromeAsKnockoutWhite: false,
      includeMetadataLegend: true,
    };
    const payload =
      format === 'svg'
        ? generateVectorSVG(config, opts)
        : generateVectorEPS(config, opts);
    const meta = getExportMetadata(config, opts);
    triggerFileDownload(payload, meta.filename, format);
    setToastMessage(`Exported ${meta.filename}`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const navItems: { id: StudioTab; label: string }[] = [
    { id: 'sled', label: 'Sled Preview' },
    { id: 'sheet', label: 'Vector Sheet' },
    { id: 'specs', label: 'Kit Specs' },
    { id: 'guide', label: 'Print Guide' },
  ];

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#0B0D10] text-[#E8EDF5] overflow-x-hidden">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="h-14 shrink-0 px-6 border-b border-[#1E242E] bg-[#0D1015] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('sled')}
          className="font-display text-2xl font-bold tracking-wide text-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
        >
          TahoeWrap Studio
        </button>

        {/* Zone 2: 4 Single-Line Text Nav Links */}
        <nav
          aria-label="Studio workspace views"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#F8FAFC]'
                    : 'text-[#8995A8] hover:text-[#E8EDF5]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#39FF14]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA Button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#090B0E] bg-[#39FF14] hover:bg-[#52FF33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export SVG / EPS
          </button>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {(activeTab === 'sled' || activeTab === 'sheet') && (
          <DesignSidebar
            config={config}
            onChange={handleConfigChange}
            onReset={handleReset}
          />
        )}

        <main className="flex-1 min-w-0 min-h-[540px] lg:min-h-0 overflow-hidden relative">
          {activeTab === 'sled' && (
            <SledPreviewCanvas
              config={config}
              cameraAngle={cameraAngle}
              onCameraAngleChange={setCameraAngle}
              selectedPanelId={selectedPanelId}
              onSelectPanel={setSelectedPanelId}
              onQuickExportPanel={handleQuickExportPanel}
            />
          )}

          {activeTab === 'sheet' && (
            <DieCutSheetCanvas
              config={config}
              selectedPanelId={selectedPanelId}
              onSelectPanel={setSelectedPanelId}
              onQuickExportPanel={handleQuickExportPanel}
            />
          )}

          {activeTab === 'specs' && (
            <KitSpecsView
              config={config}
              onQuickExportPanel={handleQuickExportPanel}
              onOpenMasterExport={() => setExportModalOpen(true)}
            />
          )}

          {activeTab === 'guide' && <PrintGuideView config={config} />}

          {/* Non-intrusive Export Confirmation Toast */}
          {toastMessage && (
            <div
              role="status"
              className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-lg bg-[#161C26] border border-[#39FF14]/60 text-xs font-medium text-[#F8FAFC] shadow-xl"
            >
              {toastMessage}
            </div>
          )}
        </main>
      </div>

      {/* Master SVG / EPS Vector Export Dialog */}
      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        config={config}
      />
    </div>
  );
}
