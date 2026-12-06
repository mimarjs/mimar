---

name: validation-and-input
description: Validates forms, JSON bodies, query strings and uploads in a Mimar application, and says who may send each input. Use when defining inputs, reading request data, handling PATCH updates, or writing custom rules.
---

# Validation and input

The guides: `validation.md` (rules, failures, messages, Precognition), `requests.md`, `uploads.md` and `authorization.md` (`npx mimar docs --path`).

## Rules that are easy to get wrong

- A handler reads the body only through validation: `const form = await request.validate(StorePost)`. There is no `request.input()` or `request.body` to read unchecked. The result is typed from the rules.
- **Every input says who may send it**, or it cannot be validated: `.authorize(anyone)`, `.authorize(authenticated)`, `.authorize(() => can(PostPolicy.create))`, or `.authorize((request, values) => …)`. A refusal is a 403 (or a 404 with `{ allowed: false, status: 404 }`). In a handler that loads a record, also call `authorize(PostPolicy.update, post)` before `validate`, so the policy's own 403 or 404 decides.
- Every field is optional unless `.required()`. Blank or missing input becomes `null`, and the type says so. Strings are trimmed.
- For PATCH, `.sometimes()` lets a key be absent ("leave it"), while `null` still means "clear it".
- Inputs live in the handler file that uses them. Move one to `app/http/inputs/<name>.ts` only when several handlers share it, as `app/http/inputs/email.ts` (`email()`, lowercased, at most 255 characters) is shared by the sign-in forms.
- An input that depends on a record is a function of it: `const UpdatePost = (post: Post) => input({ … }).authorize(() => can(PostPolicy.update, post))`.
- `create()` and `update()` accept only declared columns, so spreading validated values into them is safe: `Post.create({ ...form, userId: user.id })`.
- A failure from a browser form redirects back (303) with the errors and the old input; from JSON or an `api` route it is a 422 in Laravel's shape. Inertia pages read the errors from `<Form>` or `useForm`.

```ts
import { auth, authorize, can } from 'mimarjs/auth'
import { back, type HttpRequest } from 'mimarjs/http'
import { input, v } from 'mimarjs/validation'
import { Post } from 'app/models/post'
import { PostPolicy } from 'app/policies/post-policy'

const fields = {
    title: v.string().required().max(255),
    body: v.string().required(),
}
const StorePost = input(fields).authorize(() => can(PostPolicy.create))
const UpdatePost = (post: Post) => input(fields).authorize(() => can(PostPolicy.update, post))

export async function store(request: HttpRequest) {
    const form = await request.validate(StorePost)
    // form: { title: string; body: string }
    await Post.create({ ...form, userId: auth.userOrFail().id })
    return back().with('status', 'Post created.')
}

export async function update(request: HttpRequest<{ post: string }>) {
    const post = await Post.fromRoute(request, 'post')
    await authorize(PostPolicy.update, post)
    await post.update(await request.validate(UpdatePost(post)))
    return back().with('status', 'Post saved.')
}
```

## Rules

| Rule                               | Common methods                                                                                                                                                                                             |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v.string()`                       | `min`, `max`, `email`, `url`, `uuid`, `regex`, `in`, `lowercase`, `confirmed` (against `<field>Confirmation`, such as `passwordConfirmation`), `unique(Model, 'column', { ignore: row })`, `exists(Model)` |
| `v.number()`                       | `min`, `max`, `integer`, `positive`, `between`, `exists(Model)`                                                                                                                                            |
| `v.boolean()`                      | `accepted`                                                                                                                                                                                                 |
| `v.date()`, `v.instant()`          | A `Temporal.PlainDate` from `2026-06-01` (what `<input type="date">` sends), a `Temporal.Instant` from `2026-06-01T09:30:00Z`; `after`, `before`, `past`, `future`                                         |
| `v.enum(['draft', 'published'])`   | The union of the values                                                                                                                                                                                    |
| `v.array(rule)`, `v.object(shape)` | Nested input; `min`, `max`, `distinct` on arrays                                                                                                                                                           |
| `v.password()`                     | A `Password` that cannot be logged; at least 8 characters. `.min(1)` for a sign-in form                                                                                                                    |
| `v.file()`                         | An upload: `maxSize`, `mimes`, `image` (`uploads.md`)                                                                                                                                                      |

On every rule: `required`, `sometimes`, `requiredIf`, `check(fn)` (return a message to fail; may be async), `message({ max: '…' })`, `label('e-mail address')`. Rules across fields: `input({ … }).refine((values) => … ? { endsAt: 'The end comes after the start.' } : undefined)`.

A check made by hand fails the same way: `throw ValidationError.withMessages({ email: 'These credentials do not match our records.' })` (from `mimarjs/validation`).

## Query strings

```ts
const { page, sort } = await request.query({ page: v.number().integer().min(1), sort: v.enum(['new', 'top']) })
```

There is no authorize step: the route authorizes reading. An invalid optional value becomes `null`, so a mangled link still loads.

## In the browser

`InputOf<typeof StorePost>` (from `mimarjs/client`, with `import type` for the input) types a `useForm` from the server's input. With `<Form>`, give each field the name the input expects; the errors arrive by field name. Export the input from the handler file when a page needs its type.
