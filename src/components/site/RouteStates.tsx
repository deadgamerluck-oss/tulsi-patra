import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Diya } from "./decor";

/** Shared "could not load" and "not found" screens for pages that read from the backend. */
export function LoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <section className="mx-auto max-w-xl px-6 py-16 md:py-24 text-center">
      <Diya className="mx-auto size-12" />
      <h1 className="mt-5 text-3xl font-semibold text-secondary">This page could not be loaded</h1>
      <p className="mt-3 text-muted-foreground">Please try again in a moment.</p>
      <Button className="mt-6" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button>
    </section>
  );
}

export function Missing() {
  return (
    <section className="mx-auto max-w-xl px-6 py-16 md:py-24 text-center">
      <Diya className="mx-auto size-12" />
      <h1 className="mt-5 text-3xl font-semibold text-secondary">This page is not in the library</h1>
      <Link to="/library" className="mt-6 inline-block rounded-full bg-saffron px-6 py-3 font-semibold text-primary-foreground">Open the library</Link>
    </section>
  );
}
