# Draft Posts

## Overview

Draft posts are built into the same site as published posts. They are hidden from listings and direct article
routes unless the URL contains `?drafts`, for example `/?drafts` or `/my-draft?drafts`.

## Key Files And Structure

- `bin/content/readContent.js`: marks drafts and strips `.draft` from their slugs.
- `bin/content/discovery.js`: keeps drafts out of `sitemap.xml`.
- `src/utils/drafts.js`: the single `?drafts` presence check used by the UI.
- `src/pages/Blog.jsx`: hides drafts from the home listing unless `?drafts` is present.
- `src/components/blog/BlogCard.jsx`: preserves `?drafts` on draft links and shows a draft badge.
- `src/pages/BlogPost.jsx`: redirects draft routes without `?drafts` and marks them noindex.
- `src/vite/StaticRouteEmitter.js`: emits noindex metadata into draft static HTML.
- `test/draft-posts.test.js`: deterministic content, sitemap, static-route, and query-helper tests.

## How It Works

A post is a draft when its filename ends with `.draft.md` or its frontmatter has `draft: true`. For a filename
draft, the generated route is the name without `.draft` (`notes.draft.md` becomes `/notes`). Content processing
still builds all posts, so draft content is available on the same deployed site as published content.

The home listing shows only published posts by default. With `?drafts`, it includes drafts, labels them, and keeps
the query parameter on links to those drafts. Direct draft URLs render only with `?drafts`; otherwise the article
route redirects to `/404`. Draft listings and articles emit noindex metadata, and drafts never appear in the
sitemap.

## Testing Strategy

Run `npm test`. For a consuming repository, build with a draft under `content/posts/` and check in a browser that
`/?drafts` lists the draft while `/` does not, and that `/<slug>?drafts` renders it while `/<slug>` redirects.

## Important Patterns And Pitfalls

- This is visibility, not access control. A static host still serves the generated draft HTML to anyone who knows
  or guesses the URL; never put secrets or unreleased sensitive material in a draft.
- Query-string filtering runs in the client, so crawlers and `curl` can still see the static draft HTML. The static
  noindex tag and sitemap exclusion reduce discovery but cannot enforce privacy.
- Use the filename convention for drafts that should not keep a `.draft` suffix in their final URL.

---
Last updated: 2026-11-28
