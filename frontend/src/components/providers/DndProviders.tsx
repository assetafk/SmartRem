"use client";

import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { toast } from "react-toastify";

import { ProductListItem } from "@/services/api";
import { useCartStore } from "@/stores/cartStore";

export function DndProviders({ children }: { children: React.ReactNode }) {
  const addProduct = useCartStore((s) => s.addProduct);
  const setOpen = useCartStore((s) => s.setOpen);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const onDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || String(over.id) !== "cart-drop") return;
    const p = active.data.current?.product as ProductListItem | undefined;
    if (!p) return;
    try {
      await addProduct(p, 1);
      toast.success("Товар в корзине");
      setOpen(true);
    } catch {
      toast.error("Не удалось добавить в корзину");
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      {children}
    </DndContext>
  );
}
