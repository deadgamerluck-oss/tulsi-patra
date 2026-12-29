import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { KidsCompanion, KidsDivineFriends, KidsIntro, KidsStories, KidsValues } from "@/components/site/KidsWorld";
import { Band } from "@/components/site/sections";
import { LoadError, Missing } from "@/components/site/RouteStates";
import { booksQuery } from "@/lib/content.queries";
import { useI18n } from "@/lib/i18n";
import { isCharacterBook } from "@/lib/kids-characters";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/kids")({
  head: () => pageHead("Sanatan Kids", "Explore the Gita and Hanuman Chalisa with Tulsipatra's illustrated companion: stories of courage, kindness and devotion for children."),
  loader: ({ context }) => context.queryClient.ensureQueryData(booksQuery),
  component: Kids,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function Kids() {
  const { t } = useI18n();
  const { data: books } = useSuspenseQuery(booksQuery);
  return <>
    <KidsIntro friends={false} />
    <Band title={t.pages.kids.stories} sub={t.pages.kids.invitation}>
      <KidsStories books={books.filter((book) => book.section === "kids" && !isCharacterBook(book.slug))} />
    </Band>
    <section className="kids-world border-y border-kids-outline/20 pt-12"><KidsDivineFriends /></section>
    <Band title={t.pages.kids.valuesTitle} tone="muted"><KidsValues /></Band>
    <section className="mx-auto max-w-6xl px-6 py-12"><KidsCompanion /></section>
  </>;
}