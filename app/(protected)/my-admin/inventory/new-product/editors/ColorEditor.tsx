'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Plus, Check, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Product {
  colors?: string[];
  [key: string]: unknown;
}

interface ColorMeta {
  value: string;
  label: string;
  hex?: string;
}

const PRESET_COLORS: ColorMeta[] = [
  { value: 'black', label: 'Black', hex: '#09090b' },
  { value: 'white', label: 'White', hex: '#fafafa' },
  { value: 'green', label: 'Green', hex: '#22c55e' },
  { value: 'blue', label: 'Blue', hex: '#2563eb' },
  { value: 'red', label: 'Red', hex: '#ef4444' },
  { value: 'yellow', label: 'Yellow', hex: '#eab308' },
  { value: 'pink', label: 'Pink', hex: '#ec4899' },
  { value: 'purple', label: 'Purple', hex: '#9333ea' },
  { value: 'orange', label: 'Orange', hex: '#f97316' },
  { value: 'brown', label: 'Brown', hex: '#7c2d12' },
  { value: 'grey', label: 'Grey', hex: '#71717a' },
  { value: 'natural', label: 'Natural', hex: '#e8d5b7' },
];

interface ColorEditorProps {
  /** Currently selected color values stored on the product doc */
  value: string[];
  setField: (f: keyof Product, v: unknown) => void;
}

// ─── Swatch ───────────────────────────────────────────────────────────────────

function ColorSwatch({ hex, size = 14 }: { hex?: string; size?: number }) {
  if (!hex) return null;
  return (
    <span
      className="inline-block shrink-0 rounded-full border border-zinc-200 dark:border-zinc-600"
      style={{ width: size, height: size, backgroundColor: hex }}
    />
  );
}

// ─── ColorEditor ─────────────────────────────────────────────────────────────

export function ColorEditor({ value, setField }: ColorEditorProps) {
  const selected: string[] = Array.isArray(value) ? value : [];

  const [open, setOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customHex, setCustomHex] = useState('#000000');
  const [showCustom, setShowCustom] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Merge presets with any custom colors already stored on the product
  const [allColors, setAllColors] = useState<ColorMeta[]>(() => {
    const presetValues = new Set(PRESET_COLORS.map((c) => c.value));
    const extras = selected
      .filter((v) => !presetValues.has(v))
      .map((v): ColorMeta => ({ value: v, label: v }));
    return [...PRESET_COLORS, ...extras];
  });

  // Sync if parent value changes with unknown colors (e.g. loaded from Firestore)
  useEffect(() => {
    const known = new Set(allColors.map((c) => c.value));
    const extras = selected
      .filter((v) => !known.has(v))
      .map((v): ColorMeta => ({ value: v, label: v }));
    if (extras.length > 0) setAllColors((prev) => [...prev, ...extras]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // ── Toggle selection ─────────────────────────────────────────────────────
  const toggle = (colorValue: string) => {
    const next = selected.includes(colorValue)
      ? selected.filter((v) => v !== colorValue)
      : [...selected, colorValue];
    setField('colors', next); // → updateDoc in parent → Firestore
  };

  // ── Remove via badge ─────────────────────────────────────────────────────
  const remove = (colorValue: string) => {
    setField(
      'colors',
      selected.filter((v) => v !== colorValue),
    );
  };

  // ── Add custom color and immediately select it ────────────────────────────
  const addCustom = () => {
    const label = customInput.trim();
    if (!label) return;
    const slug = label.toLowerCase().replace(/\s+/g, '-');

    if (!allColors.find((c) => c.value === slug)) {
      setAllColors((prev) => [...prev, { value: slug, label, hex: customHex }]);
    }
    if (!selected.includes(slug)) {
      setField('colors', [...selected, slug]);
    }
    setCustomInput('');
    setCustomHex('#000000');
    setShowCustom(false);
  };

  const selectedMeta = selected.map(
    (v) =>
      allColors.find((c) => c.value === v) ?? {
        value: v,
        label: v,
        hex: undefined,
      },
  );

  return (
    <div className="space-y-2">
      {/* Selected badges */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedMeta.map((c) => (
            <Badge
              key={c.value}
              variant="secondary"
              className="flex items-center gap-1.5 pl-1.5 pr-1 py-1 text-xs"
            >
              <ColorSwatch hex={c.hex} size={10} />
              {c.label}
              <button
                type="button"
                onClick={() => remove(c.value)}
                className="ml-0.5 rounded-sm opacity-60 hover:opacity-100 focus:outline-none"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Picker popover */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between font-normal"
          >
            <span className="text-zinc-500 dark:text-zinc-400">
              {selected.length === 0
                ? 'Select colors…'
                : `${selected.length} color${selected.length !== 1 ? 's' : ''} selected`}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-64 p-2" align="start">
          {/* Color grid */}
          <div className="grid grid-cols-2 gap-0.5">
            {allColors.map((color) => {
              const isSelected = selected.includes(color.value);
              return (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => toggle(color.value)}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors text-left',
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-800'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50',
                  )}
                >
                  <ColorSwatch hex={color.hex} size={12} />
                  <span className="flex-1 truncate">{color.label}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="my-2 border-t border-zinc-100 dark:border-zinc-800" />

          {/* Custom color form */}
          {showCustom ? (
            <div className="space-y-2 px-1">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customHex}
                  onChange={(e) => setCustomHex(e.target.value)}
                  className="h-8 w-8 shrink-0 cursor-pointer rounded border border-zinc-200 p-0.5 dark:border-zinc-700"
                  title="Pick hex color"
                />
                <Input
                  ref={inputRef}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addCustom()}
                  placeholder="e.g. Midnight Blue"
                  className="h-8 text-sm"
                  autoFocus
                />
              </div>
              {/* Live preview */}
              {customInput.trim() && (
                <div className="flex items-center gap-2 rounded-md border border-dashed border-zinc-200 px-2 py-1 dark:border-zinc-700">
                  <ColorSwatch hex={customHex} size={12} />
                  <span className="text-xs text-zinc-500">
                    "{customInput.trim()}" will be added as{' '}
                    <span className="font-mono">
                      {customInput.trim().toLowerCase().replace(/\s+/g, '-')}
                    </span>
                  </span>
                </div>
              )}
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  className="h-7 flex-1 text-xs"
                  onClick={addCustom}
                  disabled={!customInput.trim()}
                >
                  Add color
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => {
                    setShowCustom(false);
                    setCustomInput('');
                    setCustomHex('#000000');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowCustom(true);
                setTimeout(() => inputRef.current?.focus(), 50);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Add custom color…
            </button>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
