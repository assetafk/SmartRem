"use client";

import { useEffect, useRef, useState } from "react";
import { Grid, type CellComponentProps } from "react-window";

import { ProductListItem } from "@/services/api";

import { ProductCard } from "./ProductCard";

type CellExtra = {
  products: ProductListItem[];
  colCount: number;
};

function CatalogCell(props: CellComponentProps<CellExtra>) {
  const { columnIndex, rowIndex, style, ariaAttributes, products, colCount } = props;
  const idx = rowIndex * colCount + columnIndex;
  if (idx >= products.length) {
    return <div style={style} {...ariaAttributes} />;
  }
  return (
    <div style={style} className="box-border p-2" {...ariaAttributes}>
      <ProductCard product={products[idx]} />
    </div>
  );
}

export function ProductList({ products }: { products: ProductListItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 360, h: 480 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setDims({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    setDims({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  if (products.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-300 py-16 text-center text-zinc-500 dark:border-zinc-600">
        По заданным фильтрам ничего не найдено.
      </p>
    );
  }

  const colCount = Math.max(1, Math.floor(dims.w / 272));
  const rowCount = Math.ceil(products.length / colCount);
  const colWidth = Math.floor(dims.w / colCount) || 272;

  return (
    <div
      ref={containerRef}
      className="h-[min(70vh,720px)] w-full min-h-[360px]"
    >
      <Grid
        style={{ width: "100%", height: "100%" }}
        columnCount={colCount}
        columnWidth={colWidth}
        rowCount={rowCount}
        rowHeight={428}
        cellComponent={CatalogCell}
        cellProps={{ products, colCount }}
        overscanCount={2}
      />
    </div>
  );
}
