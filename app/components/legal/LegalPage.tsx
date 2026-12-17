import type { ReactNode } from "react";
import { LEGAL_UPDATED_AT } from "@/lib/legal";
import SiteFooter from "../SiteFooter";

interface LegalPageProps {
  title: string;
  summary: string;
  children: ReactNode;
}

export default function LegalPage({ title, summary, children }: LegalPageProps) {
  return (
    <>
      <main className="flex-1 pt-28">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-[65ch] text-lg">{summary}</p>
          <p className="mt-2 text-sm text-muted-foreground">Última revisión: {LEGAL_UPDATED_AT}</p>
          <div className="max-w-[65ch] leading-relaxed [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_code]:text-sm [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
            {children}
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
