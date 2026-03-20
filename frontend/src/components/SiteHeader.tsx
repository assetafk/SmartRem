"use client";

import { useDroppable } from "@dnd-kit/core";
import Link from "next/link";

import { useCartStore } from "@/stores/cartStore";
import { useCompareStore } from "@/stores/compareStore";

import { CartDrawer } from "./Cart";

export function SiteHeader() {
  const { setNodeRef, isOver } = useDroppable({ id: "cart-drop" });
  const cart = useCartStore((s) => s.cart);
  const setOpen = useCartStore((s) => s.setOpen);
  const count =
    cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
  const compareN = useCompareStore((s) => s.ids.length);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400"
          >
            SmartRem
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-2 sm:gap-4">
            <Link
              href="/compare"
              className="text-sm font-medium text-zinc-700 hover:text-emerald-600 dark:text-zinc-300 dark:hover:text-emerald-400"
            >
              Сравнение
              {compareN > 0 ? (
                <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                  {compareN}
                </span>
              ) : null}
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium text-zinc-700 hover:text-emerald-600 dark:text-zinc-300 dark:hover:text-emerald-400"
            >
              Вход
            </Link>
            <button
              ref={setNodeRef}
              type="button"
              onClick={() => setOpen(true)}
              className={`relative rounded-xl border-2 px-4 py-2 text-sm font-semibold transition ${
                isOver
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
                  : "border-zinc-300 text-zinc-800 hover:border-emerald-400 dark:border-zinc-600 dark:text-zinc-100"
              }`}
            >
              Корзина
              {count > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1 text-[11px] font-bold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              ) : null}
            </button>
          </nav>
        </div>
      </header>
      <CartDrawer />
    </>
  );
}
