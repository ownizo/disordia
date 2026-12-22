import { createFileRoute } from "@tanstack/react-router";
import { detailSearch, experienceDetailHead, ExperiencePage } from "@/components/experience-detail";

export const Route = createFileRoute("/es/experiences/$code")({
  validateSearch: detailSearch,
  head: ({ params }) => experienceDetailHead("es", params.code),
  component: Page,
});

function Page() {
  return <ExperiencePage lang="es" code={Route.useParams().code} from={Route.useSearch().from} />;
}
