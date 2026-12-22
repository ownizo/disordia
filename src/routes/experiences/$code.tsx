import { createFileRoute } from "@tanstack/react-router";
import { detailSearch, experienceDetailHead, ExperiencePage } from "@/components/experience-detail";

export const Route = createFileRoute("/experiences/$code")({
  validateSearch: detailSearch,
  head: ({ params }) => experienceDetailHead("en", params.code),
  component: Page,
});

function Page() {
  return <ExperiencePage lang="en" code={Route.useParams().code} from={Route.useSearch().from} />;
}
