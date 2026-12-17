import type { MetadataRoute } from "next";

// Los buscadores no aportan nada en la API y gastarían cupo de Vercel y de WeatherAPI
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/api/" } };
}
