"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  initial: string;
  onChange: (value: string) => void;
};

export function SearchBar({ initial, onChange }: Props) {
  const [value, setValue] = useState(initial);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    setValue(initial);
  }, [initial]);

  useEffect(() => {
    const t = setTimeout(() => onChangeRef.current(value), 350);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div className="w-full">
      <label className="sr-only" htmlFor="catalog-search">
        Поиск
      </label>
      <input
        id="catalog-search"
        type="search"
        placeholder="Поиск по названию и описанию…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none ring-emerald-500/30 transition focus:border-emerald-500 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900"
        autoComplete="off"
      />
    </div>
  );
}
