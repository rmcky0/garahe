import { useEffect, useState } from 'react';
import {
  Check,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  X,
} from 'lucide-react';

export type PlateShape = 'standard' | 'motorcycle' | 'euro' | 'vintage';
export type PlateFont = 'stamped' | 'industrial' | 'modern' | 'serif';
export type PlateSeparator = 'none' | 'star' | 'dot' | 'dash';
export type PlateDesignStyle = 'clean' | 'top-stripe' | 'scenic' | 'double-border';

export interface CustomPlateConfig {
  presetId: string;
  shape: PlateShape;
  font: PlateFont;
  design: PlateDesignStyle;
  bgColor: string;
  textColor: string;
  accentColor: string;
  customText: string;
  topCaption: string;
  bottomCaption: string;
  yearTag: string;
  separator: PlateSeparator;
  embossed: boolean;
  showSlots: boolean;
  weathered: boolean;
}

interface PlatePreset {
  id: string;
  name: string;
  config: Partial<CustomPlateConfig>;
}

const PLATE_PRESETS: PlatePreset[] = [
  {
    id: 'modern-white',
    name: 'Modern White',
    config: {
      bgColor: '#F5F6F2',
      textColor: '#181C1A',
      accentColor: '#244C3A',
      design: 'top-stripe',
      font: 'stamped',
      topCaption: '',
      bottomCaption: 'REGION 7',
      yearTag: '',
      separator: 'none',
      weathered: false,
    },
  },
  {
    id: '1960-green',
    name: '1960 Green',
    config: {
      bgColor: '#235A3B',
      textColor: '#F4F1E4',
      accentColor: '#E5CE9A',
      design: 'clean',
      font: 'stamped',
      topCaption: '',
      bottomCaption: 'MANILA',
      yearTag: '60',
      separator: 'star',
      weathered: true,
    },
  },
  {
    id: '1970-yellow',
    name: '1970 Yellow',
    config: {
      bgColor: '#F0C828',
      textColor: '#1B3A7A',
      accentColor: '#1B3A7A',
      design: 'clean',
      font: 'industrial',
      topCaption: '',
      bottomCaption: 'PHILIPPINES',
      yearTag: '70',
      separator: 'star',
      weathered: false,
    },
  },
  {
    id: '1949-red',
    name: '1949 Red',
    config: {
      bgColor: '#A92B24',
      textColor: '#F3DFC1',
      accentColor: '#F3DFC1',
      design: 'double-border',
      font: 'stamped',
      topCaption: '',
      bottomCaption: 'PHILIPPINES',
      yearTag: '49',
      separator: 'star',
      weathered: true,
    },
  },
  {
    id: '1964-blue',
    name: '1964 Blue',
    config: {
      bgColor: '#286FA6',
      textColor: '#F5F7FA',
      accentColor: '#F5F7FA',
      design: 'clean',
      font: 'modern',
      topCaption: 'CENTENNIAL',
      bottomCaption: 'PHILIPPINES',
      yearTag: '64',
      separator: 'dash',
      weathered: true,
    },
  },
  {
    id: '1951-espresso',
    name: '1951 Espresso',
    config: {
      bgColor: '#4A2C22',
      textColor: '#E9AA52',
      accentColor: '#E9AA52',
      design: 'double-border',
      font: 'stamped',
      topCaption: '',
      bottomCaption: 'PHILIPPINES',
      yearTag: '51',
      separator: 'dash',
      weathered: true,
    },
  },
  {
    id: '2003-scenic',
    name: '2003 Scenic',
    config: {
      bgColor: '#EEF5F0',
      textColor: '#1D5E3C',
      accentColor: '#2D8A57',
      design: 'scenic',
      font: 'stamped',
      topCaption: '',
      bottomCaption: 'MATATAG NA REPUBLIKA',
      yearTag: '',
      separator: 'dot',
      weathered: false,
    },
  },
  {
    id: 'garage-matte',
    name: 'Garage Matte',
    config: {
      bgColor: '#1D2421',
      textColor: '#F2E7CF',
      accentColor: '#D88A35',
      design: 'double-border',
      font: 'stamped',
      topCaption: 'GARAHE EDITION',
      bottomCaption: 'PHILIPPINES',
      yearTag: '26',
      separator: 'dot',
      weathered: false,
    },
  },
];

const DEFAULT_CONFIG: CustomPlateConfig = {
  presetId: '1960-green',
  shape: 'standard',
  font: 'stamped',
  design: 'clean',
  bgColor: '#235A3B',
  textColor: '#F4F1E4',
  accentColor: '#E5CE9A',
  customText: '',
  topCaption: '',
  bottomCaption: 'PHILIPPINES',
  yearTag: '26',
  separator: 'star',
  embossed: true,
  showSlots: true,
  weathered: false,
};

function getStorageKey(vehicleKey: string) {
  return `garahe:custom-plate-studio:${vehicleKey}`;
}

function loadConfig(vehicleKey: string, defaultShape: PlateShape): CustomPlateConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_CONFIG, shape: defaultShape };
  try {
    const raw = window.localStorage.getItem(getStorageKey(vehicleKey));
    if (!raw) return { ...DEFAULT_CONFIG, shape: defaultShape };
    return { ...DEFAULT_CONFIG, shape: defaultShape, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CONFIG, shape: defaultShape };
  }
}

function formatPlateSegments(raw: string): [string, string] {
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return ['ABC', '1234'];
  const parts = cleaned.split(/[\s-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return [parts[0], parts.slice(1).join(' ')];
  }
  const match = cleaned.match(/^([A-Z]+)(\d+.*)$|^(\d+)([A-Z]+.*)$/);
  if (match) {
    if (match[1] && match[2]) return [match[1], match[2]];
    if (match[3] && match[4]) return [match[3], match[4]];
  }
  return [cleaned, ''];
}

interface RealPlateStudioProps {
  vehicleKey: string;
  vehicleType: string;
  plateNumber?: string;
  onEditVehiclePlate: () => void;
}

export function RealPlateStudio({
  vehicleKey,
  vehicleType,
  plateNumber,
  onEditVehiclePlate,
}: RealPlateStudioProps) {
  const defaultShape: PlateShape = vehicleType === 'car' ? 'standard' : 'motorcycle';
  const [config, setConfig] = useState<CustomPlateConfig>(() =>
    loadConfig(vehicleKey, defaultShape)
  );
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [activeTab, setActiveTab] = useState<'style' | 'text' | 'colors'>('style');

  useEffect(() => {
    setConfig(loadConfig(vehicleKey, defaultShape));
  }, [vehicleKey, defaultShape]);

  const updateConfig = (patch: Partial<CustomPlateConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(getStorageKey(vehicleKey), JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const applyPreset = (preset: PlatePreset) => {
    updateConfig({ ...preset.config, presetId: preset.id });
  };

  const resetDesign = () => {
    updateConfig({ ...DEFAULT_CONFIG, shape: defaultShape, customText: '' });
  };

  const displaySource = config.customText.trim() || plateNumber?.trim() || 'ABC 1234';
  const [leftPart, rightPart] = formatPlateSegments(displaySource);

  const shapeClasses: Record<PlateShape, string> = {
    standard: 'aspect-[2.12/1] max-w-[390px] rounded-[14px]',
    motorcycle: 'aspect-[1.58/1] max-w-[310px] rounded-[14px]',
    euro: 'aspect-[3.25/1] max-w-[440px] rounded-[10px]',
    vintage: 'aspect-[1.92/1] max-w-[370px] rounded-[18px]',
  };

  const fontStyle: Record<PlateFont, React.CSSProperties> = {
    stamped: {
      fontFamily: "'Barlow Condensed', Impact, 'Arial Narrow', sans-serif",
      letterSpacing: '0.07em',
    },
    industrial: {
      fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace",
      letterSpacing: '0.04em',
    },
    modern: {
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      letterSpacing: '0.06em',
    },
    serif: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      letterSpacing: '0.05em',
    },
  };

  const separatorChar =
    config.separator === 'star'
      ? '★'
      : config.separator === 'dot'
        ? '•'
        : config.separator === 'dash'
          ? '–'
          : '';

  const embossedTextShadow = config.embossed
    ? '0 1.5px 0 rgba(255,255,255,0.38), 0 -1px 0 rgba(0,0,0,0.32), 0 3px 5px rgba(0,0,0,0.28)'
    : 'none';

  const plateBackgroundStyle: React.CSSProperties =
    config.design === 'scenic'
      ? {
          backgroundImage: `linear-gradient(180deg, ${config.bgColor} 0%, #FFFFFF 52%, ${config.accentColor}38 100%)`,
          backgroundColor: config.bgColor,
        }
      : { backgroundColor: config.bgColor };

  return (
    <div className="space-y-4">
      {/* REALISTIC STAMPED METAL PLATE STAGE */}
      <div className="relative flex flex-col items-center justify-center rounded-[24px] border border-white/20 bg-black/20 px-4 py-6 backdrop-blur-md sm:px-6 sm:py-8">
        {/* The Physical Plate */}
        <div
          style={{
            ...plateBackgroundStyle,
            color: config.textColor,
            boxShadow:
              '0 22px 36px -18px rgba(0,0,0,0.65), 0 4px 10px -2px rgba(0,0,0,0.35), inset 0 2px 2px rgba(255,255,255,0.45), inset 0 -3px 4px rgba(0,0,0,0.28)',
          }}
          className={`relative flex w-full select-none flex-col justify-between overflow-hidden border-[3px] border-black/30 px-4 py-2.5 transition-all duration-300 ${shapeClasses[config.shape]}`}
        >
          {/* Metallic Brushed Reflection Sheen */}
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.28)_0%,rgba(255,255,255,0.04)_38%,rgba(0,0,0,0.06)_62%,rgba(255,255,255,0.16)_100%)]"
            aria-hidden="true"
          />

          {/* Optional Vintage Weathered Patina */}
          {config.weathered && (
            <div
              className="pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 14% 22%, rgba(72,48,28,0.45), transparent 28%), radial-gradient(circle at 86% 78%, rgba(55,36,20,0.5), transparent 32%), repeating-linear-gradient(-35deg, rgba(0,0,0,0.06) 0px, rgba(0,0,0,0.06) 1px, transparent 1px, transparent 5px)',
              }}
              aria-hidden="true"
            />
          )}

          {/* Optional Top Regional Color Stripe */}
          {config.design === 'top-stripe' && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
              style={{ backgroundColor: config.accentColor }}
              aria-hidden="true"
            />
          )}

          {/* Optional Scenic Subtle Horizon Emblem */}
          {config.design === 'scenic' && (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-20"
              style={{
                background: `radial-gradient(ellipse at 50% 100%, ${config.accentColor}, transparent 68%)`,
              }}
              aria-hidden="true"
            />
          )}

          {/* Inner Stamped Embossed Rim */}
          <div
            style={{
              borderColor:
                config.design === 'double-border'
                  ? config.accentColor
                  : 'rgba(255,255,255,0.34)',
            }}
            className={`pointer-events-none absolute inset-[5px] rounded-[9px] border-2 shadow-[inset_0_1px_1px_rgba(0,0,0,0.22),0_1px_1px_rgba(255,255,255,0.25)] ${
              config.design === 'double-border' ? 'border-opacity-85' : ''
            }`}
            aria-hidden="true"
          />

          {/* Realistic Stamped Oval Mounting Slots / Bolts */}
          {config.showSlots && (
            <>
              <span
                className="pointer-events-none absolute left-3.5 top-2.5 h-2 w-4 rounded-full border border-black/35 bg-[#121614]/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.35)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute right-3.5 top-2.5 h-2 w-4 rounded-full border border-black/35 bg-[#121614]/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.35)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute bottom-2.5 left-3.5 h-2 w-4 rounded-full border border-black/35 bg-[#121614]/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.35)]"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute bottom-2.5 right-3.5 h-2 w-4 rounded-full border border-black/35 bg-[#121614]/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.35)]"
                aria-hidden="true"
              />
            </>
          )}

          {/* Top Caption */}
          <div className="relative z-10 flex min-h-[16px] items-center justify-center pt-1">
            {config.topCaption.trim() && (
              <span
                style={{ textShadow: embossedTextShadow }}
                className="truncate px-8 text-[10px] font-black uppercase tracking-[0.22em] opacity-90 sm:text-[11px]"
              >
                {config.topCaption}
              </span>
            )}
          </div>

          {/* Center Stamped Plate Number */}
          <div className="relative z-10 my-auto flex items-center justify-center gap-2 px-2 text-center">
            <span
              style={{
                ...fontStyle[config.font],
                textShadow: embossedTextShadow,
              }}
              className={`tabular-nums font-black uppercase leading-none ${
                config.shape === 'euro'
                  ? 'text-4xl sm:text-5xl'
                  : config.shape === 'motorcycle'
                    ? 'text-4xl sm:text-5xl'
                    : 'text-5xl sm:text-6xl'
              }`}
            >
              {leftPart}
            </span>

            {rightPart && separatorChar && (
              <span
                style={{
                  color: config.accentColor,
                  textShadow: embossedTextShadow,
                }}
                className="text-xl font-black leading-none sm:text-2xl"
                aria-hidden="true"
              >
                {separatorChar}
              </span>
            )}

            {rightPart && (
              <span
                style={{
                  ...fontStyle[config.font],
                  textShadow: embossedTextShadow,
                }}
                className={`tabular-nums font-black uppercase leading-none ${
                  config.shape === 'euro'
                    ? 'text-4xl sm:text-5xl'
                    : config.shape === 'motorcycle'
                      ? 'text-4xl sm:text-5xl'
                      : 'text-5xl sm:text-6xl'
                }`}
              >
                {rightPart}
              </span>
            )}
          </div>

          {/* Bottom Legend + Year Stamp */}
          <div className="relative z-10 flex min-h-[18px] items-center justify-center gap-2.5 pb-0.5">
            {config.bottomCaption.trim() && (
              <span
                style={{ textShadow: embossedTextShadow }}
                className="truncate px-6 text-[10px] font-black uppercase tracking-[0.24em] opacity-90 sm:text-xs"
              >
                {config.bottomCaption}
              </span>
            )}

            {config.yearTag.trim() && (
              <span
                style={{
                  borderColor: config.accentColor,
                  textShadow: embossedTextShadow,
                }}
                className="shrink-0 rounded border px-1.5 py-0.5 tabular-nums text-[10px] font-black leading-none tracking-wider"
              >
                {config.yearTag}
              </span>
            )}
          </div>
        </div>

        {/* Stage Action Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setIsCustomizing((prev) => !prev)}
            aria-expanded={isCustomizing}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold backdrop-blur-md transition active:scale-95 ${
              isCustomizing
                ? 'border-[#D8C393] bg-[#D8C393] text-[#173226]'
                : 'border-white/25 bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            {isCustomizing ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Done customizing
              </>
            ) : (
              <>
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Customize plate
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onEditVehiclePlate}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-3.5 text-xs font-semibold text-white/90 backdrop-blur-md transition hover:bg-white/15 active:scale-95"
          >
            {plateNumber ? 'Edit saved plate' : '+ Set vehicle plate'}
          </button>
        </div>
      </div>

      {/* EXPANDABLE PLATE CUSTOMIZER DRAWER */}
      {isCustomizing && (
        <div className="garahe-widget-enter space-y-4 rounded-[22px] border border-white/20 bg-[#12291F]/80 p-4 text-white backdrop-blur-xl">
          {/* Customizer Tabs + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1 rounded-xl border border-white/15 bg-black/25 p-1">
              {(
                [
                  { id: 'style', label: 'Era & Shape', Icon: Sparkles },
                  { id: 'text', label: 'Text & Font', Icon: Type },
                  { id: 'colors', label: 'Colors & Finish', Icon: Palette },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition ${
                    activeTab === id
                      ? 'bg-white text-[#183327]'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetDesign}
                aria-label="Reset plate design"
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 text-[11px] font-semibold text-white/85 transition hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsCustomizing(false)}
                aria-label="Close plate customizer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white/85 transition hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* TAB 1: ERA PRESETS, SHAPE & DESIGN */}
          {activeTab === 'style' && (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/65">
                  Classic &amp; Modern Era Presets
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {PLATE_PRESETS.map((preset) => {
                    const active = config.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                          active
                            ? 'border-[#D8C393] bg-[#D8C393]/20 text-[#F4E2B8]'
                            : 'border-white/15 bg-white/8 text-white/85 hover:bg-white/15'
                        }`}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-md border border-white/30 shadow-xs"
                          style={{ backgroundColor: preset.config.bgColor }}
                        />
                        <span className="truncate">{preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Plate Shape
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['standard', 'Standard Car'],
                        ['motorcycle', 'Motorcycle'],
                        ['euro', 'Euro Slim'],
                        ['vintage', 'Vintage Tall'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateConfig({ shape: id })}
                        className={`min-h-9 rounded-xl border px-2.5 text-xs font-bold transition ${
                          config.shape === id
                            ? 'border-[#D8C393] bg-white text-[#183327]'
                            : 'border-white/15 bg-white/8 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Plate Layout Design
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['clean', 'Classic Stamped'],
                        ['top-stripe', 'Top Stripe'],
                        ['scenic', 'Scenic Tint'],
                        ['double-border', 'Double Rim'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateConfig({ design: id })}
                        className={`min-h-9 rounded-xl border px-2.5 text-xs font-bold transition ${
                          config.design === id
                            ? 'border-[#D8C393] bg-white text-[#183327]'
                            : 'border-white/15 bg-white/8 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TEXT, FONT & SEPARATOR */}
          {activeTab === 'text' && (
            <div className="space-y-3.5">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Display text (optional override)
                  </span>
                  <input
                    type="text"
                    value={config.customText}
                    onChange={(e) => updateConfig({ customText: e.target.value })}
                    placeholder={plateNumber || 'e.g., 49 319 or ABC 1234'}
                    maxLength={14}
                    className="min-h-10 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold uppercase text-white placeholder:text-white/40 outline-none focus:border-[#D8C393]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Top caption
                  </span>
                  <input
                    type="text"
                    value={config.topCaption}
                    onChange={(e) => updateConfig({ topCaption: e.target.value })}
                    placeholder="e.g., PILIPINAS or CENTENNIAL"
                    maxLength={22}
                    className="min-h-10 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold uppercase text-white placeholder:text-white/40 outline-none focus:border-[#D8C393]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Bottom caption
                  </span>
                  <input
                    type="text"
                    value={config.bottomCaption}
                    onChange={(e) => updateConfig({ bottomCaption: e.target.value })}
                    placeholder="e.g., PHILIPPINES, MANILA, CEBU"
                    maxLength={24}
                    className="min-h-10 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold uppercase text-white placeholder:text-white/40 outline-none focus:border-[#D8C393]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Year / Corner Stamp
                  </span>
                  <input
                    type="text"
                    value={config.yearTag}
                    onChange={(e) => updateConfig({ yearTag: e.target.value })}
                    placeholder="e.g., 26, 60, 70"
                    maxLength={6}
                    className="min-h-10 w-full rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold uppercase text-white placeholder:text-white/40 outline-none focus:border-[#D8C393]"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Lettering Font
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['stamped', 'Stamped Tall'],
                        ['industrial', 'Industrial'],
                        ['modern', 'Modern Bold'],
                        ['serif', 'Vintage Serif'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateConfig({ font: id })}
                        className={`min-h-9 rounded-xl border px-2.5 text-xs font-bold transition ${
                          config.font === id
                            ? 'border-[#D8C393] bg-white text-[#183327]'
                            : 'border-white/15 bg-white/8 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
                    Center Separator
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        ['none', 'None'],
                        ['star', '★'],
                        ['dot', '•'],
                        ['dash', '–'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateConfig({ separator: id })}
                        className={`min-h-9 rounded-xl border text-xs font-bold transition ${
                          config.separator === id
                            ? 'border-[#D8C393] bg-white text-[#183327]'
                            : 'border-white/15 bg-white/8 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: COLORS & REALISTIC METAL FINISH */}
          {activeTab === 'colors' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                <label className="flex flex-col gap-1.5 rounded-xl border border-white/15 bg-white/8 p-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Plate Color
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={config.bgColor}
                      onChange={(e) =>
                        updateConfig({ bgColor: e.target.value, presetId: 'custom' })
                      }
                      className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="truncate font-mono text-[11px] uppercase text-white/80">
                      {config.bgColor}
                    </span>
                  </div>
                </label>

                <label className="flex flex-col gap-1.5 rounded-xl border border-white/15 bg-white/8 p-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Text Color
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={config.textColor}
                      onChange={(e) =>
                        updateConfig({ textColor: e.target.value, presetId: 'custom' })
                      }
                      className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="truncate font-mono text-[11px] uppercase text-white/80">
                      {config.textColor}
                    </span>
                  </div>
                </label>

                <label className="flex flex-col gap-1.5 rounded-xl border border-white/15 bg-white/8 p-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                    Trim / Star
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={config.accentColor}
                      onChange={(e) =>
                        updateConfig({ accentColor: e.target.value, presetId: 'custom' })
                      }
                      className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="truncate font-mono text-[11px] uppercase text-white/80">
                      {config.accentColor}
                    </span>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['embossed', '3D Emboss'],
                    ['showSlots', 'Bolt Slots'],
                    ['weathered', 'Vintage Wear'],
                  ] as const
                ).map(([key, label]) => {
                  const enabled = config[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={enabled}
                      onClick={() => updateConfig({ [key]: !enabled })}
                      className={`min-h-10 rounded-xl border px-2.5 text-xs font-bold transition ${
                        enabled
                          ? 'border-[#D8C393] bg-[#D8C393]/25 text-[#F4E2B8]'
                          : 'border-white/15 bg-white/8 text-white/70 hover:bg-white/15'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}