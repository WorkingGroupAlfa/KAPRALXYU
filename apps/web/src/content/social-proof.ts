import type { Locale } from '@/i18n/routing';

/**
 * Google reviews and finished installations for the home page. Only real ones belong here: copy
 * reviews word for word from the Google profile and use our own photos. While a list is empty the
 * page shows labelled empty places instead.
 */
export interface GoogleReview {
  author: string;
  /** 1–5, as given on Google. */
  rating: number;
  /** ISO date, e.g. '2026-08-14'. */
  date: string;
  /** Original wording, in the language it was written in. */
  text: string;
  /** Language of `text`, e.g. 'sk'. */
  lang: string;
}

export interface FinishedWork {
  /** File in apps/web/public/works, e.g. '/works/petrzalka-stylish.webp'. */
  src: string;
  title: Record<Locale, string>;
  /** Town or district. */
  place: string;
}

/** Fill in from the Google Business profile; the summary shows once all three are set. */
export const GOOGLE_PROFILE: { url: string; rating: number | null; count: number | null } = {
  url: '',
  rating: null,
  count: null,
};

export const GOOGLE_REVIEWS: GoogleReview[] = [];

/** The first one is shown large. */
export const FINISHED_WORKS: FinishedWork[] = [];
