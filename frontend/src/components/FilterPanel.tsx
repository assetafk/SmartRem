"use client";

import { PRODUCT_CATEGORIES } from "@/constants/categories";

type Props = {
  category: string;
  minPrice: string;
  maxPrice: string;
  ordering: string;
  onCategory: (v: string) => void;
  onMinPrice: (v: string) => void;
  onMaxPrice: (v: string) => void;
  onOrdering: (v: string) => void;
};

export function FilterPanel({
  category,
  minPrice,
  maxPrice,
  ordering,
  onCategory,
  onMinPrice,
  onMaxPrice,
  onOrdering,
}: Props) {
  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">Фильтры</h2>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-zinc-500" htmlFor="filter-category">
          Категория
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => onCategory(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        >
          <option value="">Все</option>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500" htmlFor="min-p">
            Цена от
          </label>
          <input
            id="min-p"
            inputMode="numeric"
            placeholder="0"
            value={minPrice}
            onChange={(e) => onMinPrice(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500" htmlFor="max-p">
            Цена до
          </label>
          <input
            id="max-p"
            inputMode="numeric"
            placeholder="∞"
            value={maxPrice}
            onChange={(e) => onMaxPrice(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-zinc-500" htmlFor="ordering">
          Сортировка
        </label>
        <select
          id="ordering"
          value={ordering}
          onChange={(e) => onOrdering(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        >
          <option value="name">Название (А–Я)</option>
          <option value="-name">Название (Я–А)</option>
          <option value="price">Цена ↑</option>
          <option value="-price">Цена ↓</option>
        </select>
      </div>
    </aside>
  );
}
