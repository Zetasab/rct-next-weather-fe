import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import SearchPage from "../components/search/SearchPage";

export const metadata: Metadata = {
  title: "Busca el tiempo de tu ciudad",
};

export default function Page() {
  return (
    // Lo buscado está en la URL y solo se conoce en el navegador
    <Suspense
      fallback={
        <main className="flex-1 pt-28">
          <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
            <Skeleton className="h-32 w-full rounded-3xl" />
          </div>
        </main>
      }
    >
      <SearchPage />
    </Suspense>
  );
}
