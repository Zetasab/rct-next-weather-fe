"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useHorizontalScroll } from "../useHorizontalScroll";

export interface ForecastColumn {
  id: string;
  header: ReactNode;
}

export interface ForecastRow {
  id: string;
  label: ReactNode;
  cells: ReactNode[];
}

interface ForecastTableProps {
  label: string;
  columns: ForecastColumn[];
  rows: ForecastRow[];
}

export default function ForecastTable({ label, columns, rows }: ForecastTableProps) {
  const { containerRef, canScroll, scroll } = useHorizontalScroll<HTMLElement>();

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-2xl bg-card pt-3 **:data-[slot=table-container]:pb-2 **:data-[slot=table-container]:[scrollbar-color:var(--primary)_var(--border)]">
        <Table
          // Table no expone el contenedor que se desplaza, pero siempre es su elemento padre
          ref={(table) => {
            containerRef.current = table?.parentElement ?? null;
          }}
          aria-label={label}
          className="text-base tabular-nums"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableCell className="sticky left-0 z-10 min-w-24 bg-card sm:min-w-32" />
              {columns.map(({ id, header }) => (
                <TableHead key={id} className="h-auto min-w-24 border-l px-3 pb-3 text-center align-top">
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ id, label: rowLabel, cells }) => (
              <TableRow key={id} className="border-0 hover:bg-transparent">
                {/* Fija al desplazar la tabla en horizontal, para no perder de vista qué fila es */}
                <TableHead
                  scope="row"
                  className="sticky left-0 z-10 bg-card px-3 text-center font-semibold whitespace-normal"
                >
                  {rowLabel}
                </TableHead>
                {cells.map((cell, index) => (
                  <TableCell key={columns[index].id} className="border-l px-3 py-2.5 text-center">
                    {cell}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* En móvil se desliza con el dedo y los botones taparían los datos */}
      {canScroll.left && (
        <Button
          variant="outline"
          aria-label="Ver columnas anteriores"
          onClick={() => scroll(-1)}
          className="absolute top-1/2 left-0 z-20 hidden h-16 w-8 -translate-x-1/2 -translate-y-1/2 border-primary bg-card p-0 text-primary active:-translate-y-1/2! sm:inline-flex dark:bg-card"
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
      )}
      {canScroll.right && (
        <Button
          variant="outline"
          aria-label="Ver columnas siguientes"
          onClick={() => scroll(1)}
          className="absolute top-1/2 right-0 z-20 hidden h-16 w-8 translate-x-1/2 -translate-y-1/2 border-primary bg-card p-0 text-primary active:-translate-y-1/2! sm:inline-flex dark:bg-card"
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
