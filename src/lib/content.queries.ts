import { queryOptions } from "@tanstack/react-query";
import { getBook, getChapter, getHomeHero, listBooks, listEvents } from "./content.functions";
import { getFormSettings } from "./forms.functions";
import { getGallery } from "./gallery.functions";
import { getTrackingSettings } from "./tracking.functions";

export const booksQuery = queryOptions({ queryKey: ["books"], queryFn: () => listBooks() });
export const bookQuery = (slug: string) => queryOptions({ queryKey: ["book", slug], queryFn: () => getBook({ data: { slug } }) });
export const chapterQuery = (book: string, chapter: string) => queryOptions({ queryKey: ["chapter", book, chapter], queryFn: () => getChapter({ data: { book, chapter } }) });
export const eventsQuery = queryOptions({ queryKey: ["events"], queryFn: () => listEvents() });

export const homeHeroQuery = queryOptions({ queryKey: ["home-hero"], queryFn: () => getHomeHero() });

export const formSettingsQuery = queryOptions({ queryKey: ["form-text"], queryFn: () => getFormSettings() });
export const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: () => getGallery() });
export const trackingQuery = queryOptions({ queryKey: ["tracking"], queryFn: () => getTrackingSettings(), staleTime: 60_000 });
