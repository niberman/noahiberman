/**
 * Title and description for each public route, in one place.
 *
 * The pages read these through <SEO> once React runs, and build/routePages.ts
 * writes them into a static HTML file per route at build time, so link
 * previews and readers that never run JavaScript see the same words.
 *
 * Copy rules: no proof metrics, no flight hours (those only come live from
 * ForeFlight), helicopter rating is private, airplane certificates are
 * commercial.
 */
export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  lang?: "en" | "es";
}

export const routeMeta = {
  work: {
    path: "/work",
    title: "Work | Noah Berman",
    description:
      "Work by Noah Berman: aviation software built to production, the cockpit references he flies with, a SolidWorks seat design, and platforms in use.",
  },
  aviation: {
    path: "/aviation",
    title: "Aviation | Noah Berman",
    description:
      "Commercial pilot, single and multi-engine, instrument rated, with a private helicopter rating. The full flying record, synced live from ForeFlight.",
  },
  now: {
    path: "/now",
    title: "Now | Noah Berman",
    description:
      "What Noah Berman is doing right now: looking for a full-time aviation role, software consulting through Aviari, working toward a CFI, and flying out of Centennial.",
  },
  es: {
    path: "/es",
    title: "Noah Berman | Piloto comercial e ingeniero en Denver, Colorado",
    description:
      "Noah Berman es piloto comercial de la FAA, avión monomotor y multimotor con habilitación de instrumentos, piloto privado de helicóptero, y construye las herramientas que usan pilotos y operadores. Denver, Colorado. Graduado de la Universidad de Denver.",
    lang: "es",
  },
  inoah: {
    path: "/inoah",
    title: "iNoah | Noah Berman's AI twin",
    description:
      "Ask iNoah about Noah Berman's flying, ventures, and education. An AI built by Noah that answers from his public notes.",
  },
  blog: {
    path: "/blog",
    title: "Blog | Noah Berman",
    description:
      "Aviation, AI systems, and technology insights from Noah Berman, a Denver-based commercial pilot, software engineer, and entrepreneur.",
  },
} satisfies Record<string, RouteMeta>;
