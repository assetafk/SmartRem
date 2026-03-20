import { Suspense } from "react";

import { CatalogHome } from "@/components/CatalogHome";

export default function Home() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-zinc-500">Загрузка параметров…</p>
      }
    >
      <CatalogHome />
    </Suspense>
  );
}
