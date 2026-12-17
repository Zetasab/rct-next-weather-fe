import { Skeleton } from "@/components/ui/skeleton";

// Ocupa lo mismo que el contenido real para que la página no salte al cargar
export default function HomeSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Cargando el tiempo...</span>
      <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-10 sm:px-8">
        <Skeleton className="h-9 w-44" />
        <div className="mt-4 flex h-14 items-center gap-4 sm:h-20 sm:gap-6">
          <Skeleton className="h-9 w-40 sm:h-14 sm:w-72" />
          <Skeleton className="h-10 w-24 sm:h-14 sm:w-36" />
        </div>
        <Skeleton className="mt-5 h-7 w-full max-w-xl" />
        <Skeleton className="mt-2 h-7 w-full max-w-lg" />
        <Skeleton className="mt-2 h-6 w-40" />
      </div>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Skeleton className="h-8 w-52" />
      </div>
      <Skeleton className="mt-4 h-64 w-full rounded-none" />
      <div className="h-96" />
    </div>
  );
}
