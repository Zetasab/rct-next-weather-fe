import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import HistoryPage from "../components/history/HistoryPage";

export const metadata: Metadata = {
  title: "Historial del tiempo desde 2010",
};

export default function Page() {
  return (
    // El calendario depende de la URL y de la fecha de hoy, que solo se conocen en el navegador
    <Suspense
      fallback={
        <main className="flex-1 pt-28">
          <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
            <Skeleton className="h-[32rem] w-full rounded-3xl" />
          </div>
        </main>
      }
    >
      <HistoryPage />
    </Suspense>
  );
}
