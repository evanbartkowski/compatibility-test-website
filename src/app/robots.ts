import type { MetadataRoute } from "next";
import { brandConfig } from "@/config/brand";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || brandConfig.domain;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/explore",
          "/standards",
          "/compare",
          "/assess/",
          "/couples",
          "/community",
          "/privacy",
          "/terms",
        ],
        disallow: [
          "/api/",
          "/results",
          "/history",
          "/compatibility",
          "/invite",
          "/feedback",
          "/shared",
          "/profile",
          "/settings",
          "/dashboard",
          "/admin",
          "/studio",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
