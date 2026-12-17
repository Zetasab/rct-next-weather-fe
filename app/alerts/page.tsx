import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import AlertsPage from "../components/alerts/AlertsPage";

export const metadata: Metadata = {
  title: "Alertas por mal tiempo en tu ciudad",
};

export default function Page() {
  return (
    // La ciudad está en la URL y solo se conoce en el navegador
    <Suspense
      fallback={
        <main className="flex-1 pt-28">
          <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
            <Skeleton className="h-44 w-full rounded-3xl" />
          </div>
        </main>
      }
    >
      <AlertsPage />
    </Suspense>
  );
}
