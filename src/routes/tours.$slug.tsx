import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PackagePage } from "@/components/site/PackagePage";
import { publicPackagesOptions } from "@/lib/packages";

const SEO_DEFAULTS: Record<string, { title: string; description: string }> = {
  winelands: {
    title: "Cape Winelands Wine Tour from Cape Town | RA2",
    description:
      "Explore Stellenbosch and Franschhoek on a private Cape Winelands wine tour from Cape Town. Choose tastings and stops around your interests; details are confirmed in your quote.",
  },
  "cape-town-tandem-paragliding": {
    title: "Tandem Paragliding in Cape Town | RA2",
    description:
      "Enquire about a tandem paragliding flight in Cape Town. Share your preferred date with RA2; availability and any photo or video options are confirmed before booking.",
  },
  "cape-town-scenic-helicopter-experience": {
    title: "Cape Town Scenic Helicopter Tours | RA2",
    description:
      "Plan a scenic helicopter experience in Cape Town. Ask RA2 about available flight options, dates and inclusions before booking.",
  },
  "atlantis-dunes-quad-biking-adventure": {
    title: "Atlantis Dunes Quad Biking Tour | RA2",
    description:
      "Enquire about quad biking at Atlantis Dunes near Cape Town. Share your preferred date with RA2; availability, prices and inclusions are confirmed in your quote.",
  },
  "hermanus-whale-watching-tour": {
    title: "Hermanus Whale Watching Tour from Cape Town | RA2",
    description:
      "Plan a whale watching tour to Hermanus from Cape Town. Ask RA2 about travel arrangements and seasonal availability; wildlife sightings cannot be guaranteed.",
  },
  aquila: {
    title: "Aquila Safari Tour from Cape Town | RA2",
    description:
      "Visit Aquila Game Reserve near Touws River with a private transfer from Cape Town. Ask RA2 about day trips, overnight stays and current availability.",
  },
};

export const Route = createFileRoute("/tours/$slug")({
  loader: async ({ context, params }) => {
    const packages = await context.queryClient.ensureQueryData(publicPackagesOptions);
    const pkg = packages.find((p) => p.slug === params.slug);
    if (!pkg) throw notFound();
    return { pkg, packages };
  },
  head: ({ loaderData }) => {
    const pkg = loaderData?.pkg;
    const seo = pkg ? SEO_DEFAULTS[pkg.slug] : undefined;
    return {
      meta: [
        {
          title: pkg?.seo_title || seo?.title || `${pkg?.name || "Experience"} | RA2 Travel and Tours`,
        },
        {
          name: "description",
          content: pkg?.seo_description || seo?.description || pkg?.summary || "",
        },
        {
          property: "og:title",
          content: seo?.title || pkg?.name || "RA2 Travel and Tours",
        },
        {
          property: "og:description",
          content: seo?.description || pkg?.summary || "",
        },
      ],
    };
  },
  component: Detail,
});
function Detail() {
  const { slug } = Route.useParams();
  const packages = useSuspenseQuery({
    ...publicPackagesOptions,
    initialData: Route.useLoaderData().packages,
  }).data;
  const pkg = packages.find((p) => p.slug === slug);
  if (!pkg) throw notFound();
  return (
    <PackagePage
      pkg={pkg}
      related={packages
        .filter(
          (p) =>
            p.package_type === pkg.package_type &&
            p.id !== pkg.id &&
            (p.show_in_tours || p.show_on_category_page),
        )
        .slice(0, 3)}
    />
  );
}
