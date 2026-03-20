"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";

import { ProductListItem } from "@/services/api";
import { useCartStore } from "@/stores/cartStore";
import { useCompareStore } from "@/stores/compareStore";
import { formatMoney } from "@/utils/helpers";

export function ProductCard({ product }: { product: ProductListItem }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `product-${product.id}`,
    data: { product },
  });
  const dragStyle = { transform: CSS.Translate.toString(transform) };

  const addProduct = useCartStore((s) => s.addProduct);
  const setOpen = useCartStore((s) => s.setOpen);
  const toggleCompare = useCompareStore((s) => s.toggle);
  const inCompare = useCompareStore((s) => s.has(product.id));
  const compareCount = useCompareStore((s) => s.ids.length);

  const onAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addProduct(product, 1);
      toast.success("В корзине");
      setOpen(true);
    } catch {
      toast.error("Не удалось добавить");
    }
  };

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border border-zinc-200 bg-white shadow-sm transition dark:border-zinc-800 dark:bg-zinc-900 ${
        isDragging ? "z-50 opacity-90 ring-2 ring-emerald-400" : "hover:-translate-y-0.5 hover:shadow-md"
      }`}
    >
      <div
        ref={setNodeRef}
        style={dragStyle}
        {...listeners}
        {...attributes}
        className="relative aspect-[4/3] w-full cursor-grab overflow-hidden rounded-t-2xl bg-zinc-100 active:cursor-grabbing dark:bg-zinc-800"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 280px"
          draggable={false}
        />
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">
          Тяните в корзину
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link
          href={`/product/${product.id}`}
          className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
        >
          {product.name}
        </Link>
        <p className="text-xs text-zinc-500">{product.category}</p>
        <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
          {formatMoney(product.price)}
        </p>
        <div className="mt-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onAdd}
            className="flex-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
          >
            В корзину
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!inCompare && compareCount >= 4) {
                toast.warning("Не более 4 товаров в сравнении");
                return;
              }
              toggleCompare(product.id);
              toast.info(inCompare ? "Убрано из сравнения" : "Добавлено к сравнению");
            }}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              inCompare
                ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
            }`}
          >
            Сравнить
          </button>
        </div>
      </div>
    </article>
  );
}
