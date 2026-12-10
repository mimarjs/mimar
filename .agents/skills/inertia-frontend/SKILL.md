---

name: inertia-frontend
description: Builds React pages, forms, layouts and components with Inertia, TypeScript and Tailwind CSS 4 in a Mimar application, typed from their handlers. Use when creating or editing files under resources/js/ or resources/css/, rendering pages from handlers, or sharing props.
---

# Inertia frontend (React, TypeScript, Tailwind CSS 4)

The guides: `inertia.md` (rendering, props, typed pages, links, forms, flash data, error pages, server-side rendering, testing) and `vite.md` (`npx mimar docs --path`). For client-side Inertia v3 (`@inertiajs/react`: `<Form>`, `useForm`, `<Link>`, `router`), the official docs at https://inertiajs.com/docs/v3 apply. Their server-side examples are Laravel PHP: use `inertia.md` for the server.

## Layout

| Path                                             | Holds                                                                                        |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `resources/js/app.tsx`, `ssr.tsx`, `pages.ts`    | The client entry, the server-rendering entry, the page resolver                              |
| `resources/js/pages/<Resource>/<Page>.tsx`       | Pages: `inertia.render('Posts/Index')` is `pages/Posts/Index.tsx`, default export            |
| `resources/js/layouts/`                          | Layouts, when pages share one (there are none yet)                                           |
| `resources/js/components/`                       | `Logo`; components that several pages use                                                    |
| `resources/css/app.css`                          | Tailwind CSS 4: `@import "tailwindcss"`, theme in `@theme`; there is no `tailwind.config.js` |
| `app/http/middleware/handle-inertia-requests.ts` | Shared props (`name`, `auth.user`, `flash.status`), the root view, the error page            |

`Welcome.tsx` and `Error.tsx` are the only pages. When a second page repeats markup (a header, a form field, a button), move it into a layout or a component and use it from both; reuse those before writing new ones. A type used by one page stays in that page.

## Server to page

- A handler renders with `inertia.render('Posts/Show', { post, canEdit })` from `mimarjs/inertia`. Pass only what the page needs. Hidden columns (`password`) never reach the page.
- The page types its props from the handler: `PageProps<typeof show>` from `mimarjs/client`, importing the handler with `import type`. Never import server code as a value in `resources/js/` (lint refuses it). Models arrive as their columns, timestamps as ISO strings, a paginator as `{ data, currentPage, links, … }`.
- Shared props are on every page: `auth.user` (`null` for guests, and for everyone until the application has sign-in pages), `name`, `flash.status`, and `errors`. Use them through `PageProps`, or `usePage<SharedProps>().props` in a layout.
- A message after a form: the handler returns `redirectRoute(show, { post }).with('status', 'Post saved.')` or `back().with('status', …)`. The page shows it with `{flash.status !== null && <p role="status">{flash.status}</p>}`.
- After POST, PUT, PATCH or DELETE, return a redirect. Validation failures redirect back by themselves, with errors per field.

## Links and forms

- Links come from the generated routes, never from written paths: `import { routes } from 'app/generated/routes'`, then `routes.posts.show({ post: post.id })`, `routes.posts.index()`. The key is the handler file's path in `app/http/handlers`, camelCased, then the export (`admin/users.ts` gives `routes.admin.users.index`). `npm run check` regenerates `.mimar/routes.ts`, and so does `npm run dev`. After adding a route, run `npx mimar types` so new links type-check.
- Use `<Link href={…}>` from `@inertiajs/react`, never `<a>`, for pages of this application. A link that changes something: `<Link href={routes.posts.destroy({ post: post.id })} as="button">`.
- Use `<Form action={routes.posts.store()}>` for forms. It sends the right method, CSRF token and fields, and gives `errors` and `processing`. Name each field as the server's input names it.

```tsx
import { Form, Head } from '@inertiajs/react'
import type { PageProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import type { edit } from 'app/http/handlers/posts'

export default function Edit({ post }: PageProps<typeof edit>) {
    return (
        <main className="mx-auto max-w-2xl px-6 py-12">
            <Head title={`Edit ${post.title}`} />
            <Form action={routes.posts.update({ post: post.id })} className="grid gap-5">
                {({ errors, processing }) => (
                    <>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Title
                            <input
                                name="title"
                                defaultValue={post.title}
                                required
                                aria-invalid={errors.title !== undefined}
                                className="rounded-md border border-zinc-300 px-3 py-2"
                            />
                            {errors.title !== undefined && <span className="text-red-600">{errors.title}</span>}
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Body
                            <textarea
                                name="body"
                                defaultValue={post.body}
                                required
                                rows={8}
                                className="rounded-md border border-zinc-300 px-3 py-2"
                            />
                            {errors.body !== undefined && <span className="text-red-600">{errors.body}</span>}
                        </label>
                        <div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                            >
                                Save
                            </button>
                        </div>
                    </>
                )}
            </Form>
        </main>
    )
}
```

Fields shared by the Create and Edit pages go in a component (`resources/js/components/post-fields.tsx`) that takes the post, or nothing, and `errors: Partial<Record<'title' | 'body', string>>` from `<Form>`. A field that repeats (a label, an input and its error) is worth a component of its own, `resources/js/components/text-field.tsx`. `<input type="date">` sends a date as `2026-06-01`.

A list from a paginator reads `posts.data`. Its page links are in `posts.links`, each with a `url` (or `null`) and a `label`.

## React and Tailwind

- Imports of the application's files carry `.tsx` (`app/resources/js/components/logo.tsx`). Imports of server files use `import type` and no extension (`app/http/handlers/posts`).
- Tailwind 4 utilities: `bg-blue-500/50` instead of `bg-opacity-*`, `shrink-*` and `grow-*`, `gap-*` between siblings. Match the `dark:` variants the pages use.
- Server-side rendering must produce the same markup as the browser: take times, random values and locale-dependent text from props, or compute them in `useEffect`.
- If a page does not appear or Vite reports a missing manifest, run `npm run build`, or keep `npm run dev` running.

## Checking

`npm run check` type-checks the server and the pages (two TypeScript configurations: `tsconfig.json` and `resources/js/tsconfig.json`) and lints. `npm run build` builds the client and the server-rendering bundle. Tests check pages with `assertInertia` (see the `testing-mimar-apps` skill).
