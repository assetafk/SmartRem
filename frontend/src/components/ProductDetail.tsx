"use client";

import Image from "next/image";
import { toast } from "react-toastify";

import { ProductDetail as ProductDetailType } from "@/services/api";
import { useCartStore } from "@/stores/cartStore";
import { useCompareStore } from "@/stores/compareStore";
import { formatMoney } from "@/utils/helpers";

export function ProductDetailView({ product }: { product: ProductDetailType }) {
  const addProduct = useCartStore((s) => s.addProduct);
  const setOpen = useCartStore((s) => s.setOpen);
  const toggleCompare = useCompareStore((s) => s.toggle);
  const inCompare = useCompareStore((s) => s.has(product.id));
  const compareCount = useCompareStore((s) => s.ids.length);

  const listItem = {
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    category: product.category,
  };

  const onAdd = async () => {
    try {
      await addProduct(listItem, 1);
      toast.success("Добавлено в корзину");
      setOpen(true);
    } catch {
      toast.error("Ошибка при добавлении");
    }
  };

  return (
    <article className="grid gap-8 md:grid-cols-2">
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
          {product.category}
        </p>
        <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
        <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          {formatMoney(product.price)}
        </p>
        <p className="leading-relaxed text-zinc-600 dark:text-zinc-300">
          {product.description}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onAdd}
            className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            В корзину
          </button>
          <button
            type="button"
            onClick={() => {
              if (!inCompare && compareCount >= 4) {
                toast.warning("Не более 4 товаров в сравнении");
                return;
              }
              toggleCompare(product.id);
              toast.info(inCompare ? "Убрано из сравнения" : "В сравнении");
            }}
            className={`rounded-2xl border-2 px-6 py-3 text-sm font-semibold transition ${
              inCompare
                ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
                : "border-zinc-300 text-zinc-800 hover:border-emerald-400 dark:border-zinc-600 dark:text-zinc-100"
            }`}
          >
            {inCompare ? "В сравнении" : "Сравнить"}
          </button>
        </div>
      </div>
    </article>
  );
}
