"use client";

type Props = {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, pageSize, totalCount, onPageChange }: Props) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const canPrev = page > 1;
  const canNext = page < totalPages;

  if (totalCount === 0) return null;

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-2 py-6"
      aria-label="Страницы каталога"
    >
      <button
        type="button"
        disabled={!canPrev}
        onClick={() => onPageChange(page - 1)}
        className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition enabled:hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-600 dark:enabled:hover:bg-zinc-800"
      >
        Назад
      </button>
      <span className="text-sm text-zinc-600 dark:text-zinc-400">
        Стр. {page} из {totalPages}
        <span className="ml-2 text-zinc-400">({totalCount} товаров)</span>
      </span>
      <button
        type="button"
        disabled={!canNext}
        onClick={() => onPageChange(page + 1)}
        className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition enabled:hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-600 dark:enabled:hover:bg-zinc-800"
      >
        Вперёд
      </button>
    </nav>
  );
}
