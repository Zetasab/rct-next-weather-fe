import type { Metadata } from "next";
import { Suspense } from "react";
import CityWeatherPage from "../components/city/CityWeatherPage";
import HomeSkeleton from "../components/home/HomeSkeleton";

export const metadata: Metadata = {
  title: "El tiempo en cada ciudad",
};

export default function CityPage() {
  return (
    // La ciudad está en la URL y solo se conoce en el navegador: mientras tanto se sirve el esqueleto
    <Suspense
      fallback={
        <main className="flex-1 pt-20">
          <HomeSkeleton />
        </main>
      }
    >
      <CityWeatherPage />
    </Suspense>
  );
}
