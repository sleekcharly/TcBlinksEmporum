'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { ChevronRight, Plus, X } from 'lucide-react';
import { useRef, useState } from 'react';

// ─── Types ───────────────────────────────────────────────

interface SubCategoryValue {
  type: string; // e.g. "clothing"
  item: string; // e.g. "jeans"
}

interface Product {
  subCategories?: SubCategoryValue[];
  [key: string]: unknown;
}

interface SubCategoryType {
  value: string;
  label: string;
  items: { value: string; label: string }[];
}

// ─── Seed data ───────────────────────────────────────────

const DEFAULT_SUBCATEGORIES: SubCategoryType[] = [
  {
    value: 'clothing',
    label: 'Clothing',
    items: [
      { value: 'jeans', label: 'Jeans' },
      { value: 'shirts', label: 'Shirts' },
      { value: 'jackets', label: 'Jackets' },
      { value: 'trousers', label: 'Trousers' },
      { value: 'hoodies', label: 'Hoodies' },
      { value: 'dresses', label: 'Dresses' },
      { value: 'skirts', label: 'Skirts' },
      { value: 'suits', label: 'Suits' },
    ],
  },
  {
    value: 'shoes',
    label: 'Shoes',
    items: [
      { value: 'slippers', label: 'Slippers' },
      { value: 'heels', label: 'Heels' },
      { value: 'sneakers', label: 'Sneakers' },
      { value: 'boots', label: 'Boots' },
      { value: 'sandals', label: 'Sandals' },
      { value: 'loafers', label: 'Loafers' },
      { value: 'flats', label: 'Flats' },
    ],
  },
  {
    value: 'accessories',
    label: 'Accessories',
    items: [
      { value: 'bags', label: 'Bags' },
      { value: 'belts', label: 'Belts' },
      { value: 'hats', label: 'Hats' },
      { value: 'scarves', label: 'Scarves' },
      { value: 'watches', label: 'Watches' },
      { value: 'jewelry', label: 'Jewelry' },
    ],
  },
];

function slugify(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, '-');
}

// ─── Props ──────────────────────────────────────────

interface SubCategoryEditorProps {
  value: SubCategoryValue[];
  setField: (f: keyof Product, v: unknown) => void;
}

// ---------- Component --------------------------------

export function SubCategoryEditor({ value, setField }: SubCategoryEditorProps) {
  const selected: SubCategoryValue[] = Array.isArray(value) ? value : [];

  // All known types (extended at runtime when user adds custom)
  const [allTypes, setAllTypes] = useState<SubCategoryType[]>(
    DEFAULT_SUBCATEGORIES,
  );

  // Picker state
  const [pickedType, setPickedType] = useState('');
  const [pickedItem, setPickedItem] = useState('');

  // Custom type creation
  const [showNewType, setShowNewType] = useState(false);
  const [newTypeLabel, setNewTypeLabel] = useState('');
  const newTypeLabelRef = useRef<HTMLInputElement>(null);

  // Custom item creation (within a type)
  const [showNewItem, setShowNewItem] = useState(false);
  const [newItemLabel, setNewItemLabel] = useState('');
  const newItemLabelRef = useRef<HTMLInputElement>(null);

  // Derived
  const currentType = allTypes.find((t) => t.value === pickedType) ?? null;

  // ---- Add selected pair ---------------------
  const addPair = (type: string, item: string) => {
    if (!type || !item) return;
    const already = selected.some((s) => s.type === type && s.item === item);
    if (already) return;
    setField('subCategories', [...selected, { type, item }]);
    setPickedItem('');
  };

  // ----- Remove -------------------------------
  const remove = (type: string, item: string) => {
    setField(
      'subCategories',
      selected.filter((s) => !(s.type === type && s.item === item)),
    );
  };

  // ---- Create a new top-level type ------------
  const commitNewType = () => {
    const label = newTypeLabel.trim();
    if (!label) return;
    const value = slugify(label);
    if (!allTypes.find((t) => t.value === value)) {
      setAllTypes((prev) => [...prev, { value, label, items: [] }]);
    }
    setPickedType(value);
    setPickedItem('');
    setNewTypeLabel('');
    setShowNewType(false);
  };

  // ----- Create a new item inside the current type ----------
  const commitNewItem = () => {
    const label = newItemLabel.trim();
    if (!label || !currentType) return;
    const itemValue = slugify(label);
    setAllTypes((prev) =>
      prev.map((t) =>
        t.value === currentType.value
          ? { ...t, items: [...t.items, { value: itemValue, label }] }
          : t,
      ),
    );
    addPair(currentType.value, itemValue);
    setNewItemLabel('');
    setShowNewItem(false);
  };

  // ------ Labels for display -------------------------------
  const labelFor = (type: string, item: string) => {
    const t = allTypes.find((t) => t.value === type);
    const i = t?.items.find((i) => i.value === item);
    return {
      typeLabel: t?.label ?? type,
      itemLabel: i?.label ?? item,
    };
  };

  return (
    <div className="space-y-3">
      {/* selected badges */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map(({ type, item }) => {
            const { typeLabel, itemLabel } = labelFor(type, item);
            return (
              <Badge
                key={`${type}:${item}`}
                variant="secondary"
                className="flex items-center gap-1 pl-2 pr-1 py-1 text-xs"
              >
                <span className="text-zinc-400">{typeLabel}</span>
                <ChevronRight className="h-3 w-3 text-zinc-300" />
                <span>{itemLabel}</span>
                <button
                  type="button"
                  onClick={() => remove(type, item)}
                  className="ml-1 rounded-sm opacity-60 hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}

      {/* Step  - pick type */}
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900 space-y-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-zinc-500">Category type</Label>

          {showNewType ? (
            <div className="flex gap-2">
              <Input
                ref={newTypeLabelRef}
                value={newTypeLabel}
                onChange={(e) => setNewTypeLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitNewType()}
                placeholder="e.g. Sportswear"
                className="h-9 text-sm"
                autoFocus
              />
              <Button
                type="button"
                size="sm"
                className="h-9 shrink-0"
                onClick={commitNewType}
                disabled={!newTypeLabel.trim()}
              >
                Add
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 shrink-0"
                onClick={() => {
                  setShowNewType(false);
                  setNewTypeLabel('');
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Select
                value={pickedType}
                onValueChange={(v) => {
                  setPickedType(v);
                  setPickedItem('');
                  setShowNewItem(false);
                }}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  {allTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 shrink-0 gap-1 text-xs"
                onClick={() => {
                  setShowNewType(true);
                  setTimeout(() => newTypeLabelRef.current?.focus(), 50);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                New
              </Button>
            </div>
          )}
        </div>

        {/* Step 2 - pick item (only when a type is selected) */}
        {pickedType && !showNewType && (
          <div className="space-y-1.5">
            <Label className="text-xs text-sinc-500">
              {currentType?.label ?? pickedType} item
            </Label>

            {showNewItem ? (
              <div className="flex gap-2">
                <Input
                  ref={newItemLabelRef}
                  value={newItemLabel}
                  onChange={(e) => setNewItemLabel(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitNewItem()}
                  placeholder={`e.g. Cargo pants`}
                  className="h-9 text-sm"
                  autoFocus
                />
                <Button
                  type="button"
                  size="sm"
                  className="h-9 shrink-0"
                  onClick={commitNewItem}
                  disabled={!newItemLabel.trim()}
                >
                  Add
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-9 shrink-0"
                  onClick={() => {
                    setShowNewItem(false);
                    setNewItemLabel('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Select
                  value={pickedItem}
                  onValueChange={(v) => {
                    setPickedItem(v);
                    addPair(pickedType, v);
                  }}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select item..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(currentType?.items ?? []).map((i) => {
                      const alreadyAdded = selected.some(
                        (s) => s.type === pickedType && s.item === i.value,
                      );
                      return (
                        <SelectItem
                          key={i.value}
                          value={i.value}
                          className={cn(alreadyAdded && 'opacity-40')}
                          disabled={alreadyAdded}
                        >
                          {i.label}
                          {alreadyAdded && ' ✓'}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 shrink-0 gap-1 text-xs"
                  onClick={() => {
                    setShowNewItem(true);
                    setTimeout(() => newItemLabelRef.current?.focus(), 50);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
