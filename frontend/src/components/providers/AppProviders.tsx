"use client";

import { useEffect } from "react";

import { Notifications } from "@/components/Notifications";
import { useCartStore } from "@/stores/cartStore";

import { DndProviders } from "./DndProviders";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const hydrate = useCartStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <DndProviders>
      {children}
      <Notifications />
    </DndProviders>
  );
}
