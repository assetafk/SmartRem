"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ApiError, getProducts, PaginatedProducts } from "@/services/api";

import { FilterPanel } from "./FilterPanel";
import { Pagination } from "./Pagination";
import { ProductList } from "./ProductList";
import { SearchBar } from "./SearchBar";

export function CatalogHome() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const page = Number(searchParams.get("page") ?? "1") || 1;
  const pageSize = Number(searchParams.get("page_size") ?? "12") || 12;
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPrice = searchParams.get("min_price") ?? "";
  const maxPrice = searchParams.get("max_price") ?? "";
  const ordering = searchParams.get("ordering") ?? "name";

  const patchQuery = useCallback(
    (patch: Record<string, string | number>) => {
      const p = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === "" || v == null) p.delete(k);
        else p.set(k, String(v));
      }
      router.replace(`?${p.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProducts({
      page,
      page_size: pageSize,
      search: search || undefined,
      category: category || undefined,
      min_price: minPrice || undefined,
      max_price: maxPrice || undefined,
      ordering,
    })
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          const msg =
            e instanceof ApiError
              ? e.message
              : e instanceof Error
                ? e.message
                : "Ошибка загрузки";
          setError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, pageSize, search, category, minPrice, maxPrice, ordering]);

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Каталог</h1>
      <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
        Фильтры и страница синхронизированы с адресом — ссылку можно сохранить.
      </p>
      <div className="grid gap-6 lg:grid-cols-[minmax(200px,240px)_1fr]">
        <FilterPanel
          category={category}
          minPrice={minPrice}
          maxPrice={maxPrice}
          ordering={ordering}
          onCategory={(v) => patchQuery({ category: v, page: 1 })}
          onMinPrice={(v) => patchQuery({ min_price: v, page: 1 })}
          onMaxPrice={(v) => patchQuery({ max_price: v, page: 1 })}
          onOrdering={(v) => patchQuery({ ordering: v, page: 1 })}
        />
        <div className="flex min-w-0 flex-col gap-4">
          <SearchBar
            initial={search}
            onChange={(v) => patchQuery({ search: v, page: 1 })}
          />
          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
              {error}
            </p>
          ) : null}
          {loading ? (
            <p className="py-12 text-center text-zinc-500">Загрузка каталога…</p>
          ) : null}
          {!loading && data ? <ProductList products={data.results} /> : null}
          {!loading && data ? (
            <Pagination
              page={page}
              pageSize={pageSize}
              totalCount={data.count}
              onPageChange={(p) => patchQuery({ page: p })}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
