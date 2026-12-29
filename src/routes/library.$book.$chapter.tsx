import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookReader } from "@/components/site/BookReader";
import { LoadError, Missing } from "@/components/site/RouteStates";
import { chapterQuery } from "@/lib/content.queries";

export const Route = createFileRoute("/library/$book/$chapter")({
  validateSearch: (search: Record<string, unknown>): { p?: number } => {
    const p = Number(search["p"]);
    return Number.isInteger(p) && p > 1 ? { p } : {};
  },
  loader: ({ context, params }) => context.queryClient.ensureQueryData(chapterQuery(params.book, params.chapter)),
  head: ({ loaderData }) => {
    const chapter = loaderData?.chapter.title.en ?? loaderData?.chapter.title.hi;
    const book = loaderData?.book.title.en ?? loaderData?.book.title.hi;
    const title = chapter && book ? `${chapter} — ${book} | Tulsipatra` : "Library | Tulsipatra";
    const description = loaderData?.chapter.summary.en ?? loaderData?.chapter.summary.hi ?? `Read ${chapter ?? "this chapter"} from ${book ?? "the Tulsipatra library"}, page by page.`;
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }, ...(loaderData ? [] : [{ name: "robots", content: "noindex" }])] };
  },
  component: Chapter,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function Chapter() {
  const { book, chapter } = Route.useParams();
  const { p = 1 } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(chapterQuery(book, chapter));
  return <BookReader data={data} page={p} onPage={(page) => void navigate({ to: ".", search: page > 1 ? { p: page } : {}, resetScroll: false })} />;
}
