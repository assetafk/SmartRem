"use client";

import Image from "next/image";
import { toast } from "react-toastify";

import { useCartStore } from "@/stores/cartStore";
import { formatMoney } from "@/utils/helpers";

export function CartDrawer() {
  const open = useCartStore((s) => s.open);
  const setOpen = useCartStore((s) => s.setOpen);
  const cart = useCartStore((s) => s.cart);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        aria-label="Закрыть корзину"
        onClick={() => setOpen(false)}
      />
      <aside
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
        role="dialog"
        aria-modal
        aria-labelledby="cart-title"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <h2 id="cart-title" className="text-lg font-bold">
            Корзина
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-1 text-sm text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Закрыть
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {!cart?.items.length ? (
            <p className="text-center text-sm text-zinc-500">Корзина пуста</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {cart.items.map((line) => (
                <li
                  key={line.id}
                  className="flex gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                    <Image
                      src={line.product.image}
                      alt={line.product.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{line.product.name}</p>
                    <p className="text-xs text-zinc-500">{formatMoney(line.product.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={9999}
                        value={line.quantity}
                        onChange={async (e) => {
                          const q = Number(e.target.value);
                          if (!Number.isFinite(q) || q < 1) return;
                          try {
                            await setQuantity(line.id, q);
                          } catch {
                            toast.error("Не удалось обновить количество");
                          }
                        }}
                        className="w-16 rounded border border-zinc-300 px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
                      />
                      <button
                        type="button"
                        className="text-xs text-red-600 hover:underline"
                        onClick={async () => {
                          try {
                            await removeItem(line.id);
                          } catch {
                            toast.error("Не удалось удалить");
                          }
                        }}
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                  <div className="text-right text-sm font-semibold">
                    {formatMoney(line.line_total)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
          <div className="mb-3 flex justify-between text-base font-bold">
            <span>Итого</span>
            <span className="text-emerald-600">{formatMoney(cart?.total ?? "0")}</span>
          </div>
          <p className="text-center text-xs text-zinc-500">
            Оформление заказа — демо. Данные хранятся в API.
          </p>
        </div>
      </aside>
    </>
  );
}
