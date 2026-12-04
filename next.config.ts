import { withContentlayer } from "next-contentlayer";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],
  outputFileTracingIncludes: {
    "/api/story/\\[slug\\]": ["./assets/story/*"],
  },
  images: {
    qualities: [75, 90],
  },
  // Case studies moved from the reading room to the professional pages.
  redirects: () =>
    Promise.resolve(
      ([
        ["caseStudyLees1", "lees-sandwiches-sales-transactions-aca"],
        ["caseStudyLees2", "lees-sandwiches-labor-overtime"],
        ["caseStudyLees3", "lees-sandwiches-food-safety"],
      ] as const).map(([from, to]) => ({
        source: `/blogs/${from}`,
        destination: `/work/case-studies/${to}`,
        permanent: true,
      })),
    ),
};

export default withContentlayer(nextConfig);
