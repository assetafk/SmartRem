"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ApiError, getProduct, type ProductDetail } from "@/services/api";
import { useCompareStore } from "@/stores/compareStore";
import { formatMoney } from "@/utils/helpers";

export default function ComparePage() {
  const ids = useCompareStore((s) => s.ids);
  const clear = useCompareStore((s) => s.clear);
  const [rows, setRows] = useState<ProductDetail[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (ids.length === 0) {
      setRows([]);
      setErr(null);
      return;
    }
    let cancelled = false;
    setErr(null);
    Promise.all(ids.map((id) => getProduct(id)))
      .then((r) => {
        if (!cancelled) setRows(r);
      })
      .catch((e) => {
        if (!cancelled) {
          setErr(e instanceof ApiError ? e.message : "Не удалось загрузить товары");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [ids]);

  if (ids.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-zinc-600 dark:text-zinc-400">
          Добавьте до 4 товаров кнопкой «Сравнить» в каталоге.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
        >
          В каталог
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Сравнение товаров</h1>
        <button
          type="button"
          onClick={() => clear()}
          className="text-sm font-medium text-red-600 hover:underline"
        >
          Очистить список
        </button>
      </div>
      {err ? (
        <p className="mb-4 text-sm text-red-600">{err}</p>
      ) : null}
      <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
              <th className="p-3 font-semibold text-zinc-500">Характеристика</th>
              {rows.map((p) => (
                <th key={p.id} className="max-w-[200px] p-3 font-semibold">
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-zinc-100 dark:border-zinc-800">
              <td className="p-3 font-medium text-zinc-500">Категория</td>
              {rows.map((p) => (
                <td key={p.id} className="p-3">
                  {p.category}
                </td>
              ))}
            </tr>
            <tr className="border-b border-zinc-100 dark:border-zinc-800">
              <td className="p-3 font-medium text-zinc-500">Цена</td>
              {rows.map((p) => (
                <td key={p.id} className="p-3 font-semibold text-emerald-600">
                  {formatMoney(p.price)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="align-top p-3 font-medium text-zinc-500">
                Описание
              </td>
              {rows.map((p) => (
                <td key={p.id} className="p-3 text-zinc-600 dark:text-zinc-300">
                  {p.description}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
