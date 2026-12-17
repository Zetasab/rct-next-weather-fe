import type { ReactNode } from "react";

export default function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
      <h1 className="font-heading text-4xl font-bold sm:text-6xl">{title}</h1>
      <div className="mt-4 text-lg text-muted-foreground">{children}</div>
    </div>
  );
}
