---

name: auth-and-authorization
description: Works with signing in, protected routes, email verification, policies and permission checks in a Mimar application, and adds API tokens with install:api. Use when working on login, registration, logout, password resets, protected routes, policies, who may do what, or token authentication for an API.
---

# Authentication and authorization

The guides: `authentication.md`, `authorization.md`, `passwords.md`, `verification.md`, `hashing.md` and `rate-limiting.md` (`npx mimar docs --path`).

## What this application already has

- `bootstrap/app.ts` signs users in with a session (`auth.session(User)`). It names no auth pages yet, so `authenticate()` answers 401, `guest()` redirects to `/`, and `verified()` answers 403.
- The `users` table (`email_verified_at`, `password`, `remember_token`) and its sessions table, the `User` model with `hasVerifiedEmail()`, and the `users` and `unverified` factories.
- No sign-in pages: no registration, sign-in, password reset, email verification or settings. When a task needs them, there are two ways:
    - Write them as `authentication.md`, `passwords.md` and `verification.md` show: handlers in `app/http/handlers/auth/`, pages in `resources/js/pages/Auth/`, tests in `tests/feature/auth/`, and `auth.pages({ login, home, verificationNotice })` in `bootstrap/app.ts` so the middleware sends people to them.
    - Or copy them from the React starter kit (`mimarjs/react-starter-kit` on GitHub, or a new application made with `npx create-mimar@latest my-app --starter react`). It is this application plus those pages, so its handlers, pages, layouts, components, tests and `bootstrap/app.ts` fit here as they are.
- Once there are sign-in pages, group the routes in `routes/web.ts`: `guest()` for signing up and in, `authenticate()` for any signed-in user, and inside it `verified()` for pages that need a verified address.

## Authentication

- In a handler: `auth.user()` is the `User` or `null`, `auth.userOrFail()` the `User` (a guest gets the login page or 401), and `auth.check()` and `auth.id()` are also available, all from `mimarjs/auth`. `Register` in `bootstrap/app.ts` types them as this application's `User`.
- Protect routes with middleware on a group, never with a check inside a handler: `route.group({ middleware: [authenticate()] }, (route) => { … })`.
- Passwords: `password: column.password()` on the model holds the hash. A `Password` (from `v.password()` or `new Password(text)`) is hashed when written. Check one with `hash.check(form.password, user.password)` from `mimarjs/hash`. Change one with `auth.updatePassword(user, form.password)`, which signs out other devices.
- How strong a new password must be is the application's password defaults (`app.validation().passwords()`, in the `validation-and-input` skill), which every `v.password()` follows unless it sets a strength of its own (`min`, `mixedCase`, …). A field that checks an existing password (sign-in, current password, account deletion) keeps `v.password().required().min(1)`, so a password chosen under older rules still works.
- Limit attempts on sign-in, reset and verification routes: `.middleware(throttle({ perMinute: 6 }))` from `mimarjs/http`, or `rateLimit.hit(key, { perMinute: 5 })` for a key of your own (per email and IP for a sign-in form, as Laravel's `LoginRequest` does).
- One session guard and one `User` model. A role is a column on `users`, checked in policies.

## Authorization: policies

- Authentication is not authorization, and validation is not authorization: check permission explicitly on every protected action.
- One policy per model in `app/policies/<model>-policy.ts` (`npx mimar make:policy Post`). An ability takes the user first, then the records, and returns `true`/`false`, `deny('message')` (403) or `denyAsNotFound()` (404).
- Answer `denyAsNotFound()` when the user should not learn that the record exists: another user's draft, another team's invoice. Load the record first, then authorize, so a missing record and a forbidden one give the same 404.
- Check with the function itself, not a string: `await authorize(PostPolicy.update, post)` throws the right response; `await can(PostPolicy.update, post)` returns a boolean, to pass to a page (`canEdit`). A misspelled ability does not compile.
- An ability never runs for a guest unless it is wrapped: `view: allowGuests((user, post: Post) => post.isPublished() || user?.id === post.userId)`.
- `before(user, ability)` in the policy runs first; return `true` to allow everything (an admin), nothing to let the ability decide.
- When a record belongs to the user by nature, find it through the user and skip the policy: `Post.query().where('userId', auth.userOrFail().id).fromRoute(request, 'post')`.
- Inputs authorize too: `input({ … }).authorize(() => can(PostPolicy.create))`.

```ts
import { definePolicy, deny, denyAsNotFound } from 'mimarjs/auth'
import type { Post } from 'app/models/post'
import type { User } from 'app/models/user'

export const PostPolicy = definePolicy({
    view: (user: User, post: Post) => post.isPublished() || user.id === post.userId || denyAsNotFound(),
    create: (user: User) => user.hasVerifiedEmail() || deny('Verify your email address before you write.'),
    update: (user: User, post: Post) => user.id === post.userId || denyAsNotFound(),
    delete: (user: User, post: Post) => user.id === post.userId || denyAsNotFound(),
    publish: (user: User, post: Post) => {
        if (user.id !== post.userId) return denyAsNotFound()
        return !post.isPublished() || deny('This post is already published.')
    },
})
```

A refusal that depends on the record's state (publishing a published post, archiving an archived project) is an ability too: owner first (`denyAsNotFound()`), then the state (`deny(…)`, a 403). Pass `canPublish: await can(PostPolicy.publish, post)` to the page to show the button only when it would work.

In a handler:

```ts
import { authorize } from 'mimarjs/auth'
import type { HttpRequest } from 'mimarjs/http'
import { inertia } from 'mimarjs/inertia'
import { Post } from 'app/models/post'
import { PostPolicy } from 'app/policies/post-policy'

export async function edit(request: HttpRequest<{ post: string }>) {
    const post = await Post.fromRoute(request, 'post')
    await authorize(PostPolicy.update, post)
    return inertia.render('Posts/Edit', { post })
}
```

## API tokens

For a mobile app or another client, run `npx mimar install:api`. It writes the `ApiToken` model and its migration, the `apiToken` middleware, `routes/api.ts` with `POST /api/tokens` (email, password and device name in, a token out), `GET /api/user` and `DELETE /api/tokens/current`, and their tests. It also mounts the routes in `bootstrap/app.ts`. Then run `npx mimar migrate`. A client sends `Authorization: Bearer <token>`. Put new API routes in the `[apiToken, authenticate()]` group of `routes/api.ts`, answer with `json(…)`, `created(…)` and `noContent()`, and authorize with the same policies. `authentication.md` shows how to add abilities to tokens.
