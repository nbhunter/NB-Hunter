import { unstable_cache } from "next/cache";

/**
 * Reading the site used to hit the database on every single request — seven
 * queries on the home page, each one a network round trip when the app talks
 * to Turso. That is most of the "it feels slow".
 *
 * Every public read now goes through Next's data cache with one shared tag, so
 * a warm page renders from memory and a cold page pays for the queries once.
 * Anything that writes calls `revalidateTag(CONTENT_TAG)` (see lib/actions.ts),
 * so an edit in /admin still shows up immediately.
 */
export const CONTENT_TAG = "content";

type Async<Args extends unknown[], R> = (...args: Args) => Promise<R>;

export function cachedRead<Args extends unknown[], R>(
  key: string,
  fn: Async<Args, R>,
  revalidate = 600
): Async<Args, R> {
  return unstable_cache(fn, [key], { tags: [CONTENT_TAG], revalidate });
}
