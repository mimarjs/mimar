---

name: writing-mimar-apps
description: Builds and changes Mimar application code using the installed framework's guides, resource handlers and the application's own patterns. Use when adding features, routes, handlers, models, migrations, validation, middleware, providers, configuration or any other server code.
---

# Writing Mimar applications

## 1. Read the installed guides

The `mimarjs` package ships the guides for the exact version this application uses. Mimar is new and follows Laravel's design with its own API, so never guess an API from Laravel PHP, AdonisJS, NestJS or Express. Read the guide before you use a framework API that this application does not already use.

```sh
npx mimar docs --path      # the folder: node_modules/mimarjs/docs/
npx mimar docs routing     # one guide, printed
```

Start with `documentation.md`, the index, or open the guide you need:

| Topic                                      | Guide                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| Layout, setup, configuration               | `structure.md`, `lifecycle.md`, `configuration.md`                         |
| The container, providers                   | `container.md`, `providers.md`                                             |
| Routing, requests, responses, middleware   | `routing.md`, `requests.md`, `responses.md`, `middleware.md`               |
| Validation, uploads, errors                | `validation.md`, `uploads.md`, `errors.md`                                 |
| Session, CSRF, rate limiting               | `session.md`, `csrf.md`, `rate-limiting.md`                                |
| Models, relationships, queries, pagination | `models.md`, `relationships.md`, `queries.md`, `pagination.md`             |
| Migrations, factories, seeding, raw SQL    | `migrations.md`, `factories.md`, `seeding.md`, `database.md`               |
| Sign-in, policies, passwords, verification | `authentication.md`, `authorization.md`, `passwords.md`, `verification.md` |
| Hashing, encryption, logging               | `hashing.md`, `encryption.md`, `logging.md`                                |
| Inertia pages, Vite, server-rendered views | `inertia.md`, `vite.md`, `views.md`                                        |
| Console commands, generators               | `console.md`                                                               |
| Tests                                      | `testing.md`, `database-testing.md`                                        |
| Jobs, events, scheduled tasks, cache       | `queues.md`, `events.md`, `scheduling.md`, `cache.md`, `redis.md`          |

Jobs, events, scheduled tasks and the cache have their own skill: `queues-and-workflows`.

**Not in this version yet:** file storage, notifications, broadcasting, durable workflows, the HTTP client and feature flags. Their `mimar/…` modules exist but export nothing. Do not invent their APIs. Do the work in the request or a job, or tell the user that it needs a part of the framework that has not been released. Mail goes through the `log` and `array` transports only: no SMTP or mail service yet.

## 2. Code style and files

- Read sibling files (nearby handlers, models, pages, tests) before writing, and follow their patterns instead of adding a second way to do the same job.
- Name things with domain nouns and verbs (`publish`, `isPublished`, `PostPolicy`), not `process`, `handleData` or `utils`.
- Put the main functions first and the helpers they call after them, so a file reads top-down. Keep code in its own domain: no `helpers`, `common` or `utils` modules.
- Prefer direct model queries and plain functions to repositories, managers or wrapper classes. Use early returns to keep the main path flat.
- Comments only for a non-obvious _why_. Never narrate what the code does.
- Do not create folders or documentation files the task does not need. Stay inside the skeleton's layout.

| Thing                          | Place                                                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Routes                         | `routes/web.ts` for pages (sessions, CSRF, Inertia); `routes/api.ts` for JSON under `/api` (`npx mimar install:api` adds it) |
| Handlers                       | `app/http/handlers/<resource>.ts`; a sub-folder for a group (`settings/profile.ts`)                                          |
| Validation inputs              | In the handler file that uses them; `app/http/inputs/<name>.ts` when several handlers share one                              |
| Middleware                     | `app/http/middleware/`                                                                                                       |
| Models                         | `app/models/<model>.ts`, one per file, found at startup                                                                      |
| Policies                       | `app/policies/<model>-policy.ts`                                                                                             |
| Reusable domain work           | `app/actions/<domain>.ts`: plain async functions                                                                             |
| Services, startup checks       | `app/providers/app-service-provider.ts`                                                                                      |
| Console commands               | `app/console/commands/`, found at startup                                                                                    |
| Settings                       | `config/<name>.ts`                                                                                                           |
| Migrations, factories, seeders | `database/migrations/`, `database/factories/`, `database/seeders/`                                                           |

## 3. Resource handlers

A handler is an exported function that takes the request and returns a response. One file per resource, with the seven actions:

- `index`: the list
- `create`: the form for a new one
- `store`: validate and create
- `show`: one
- `edit`: the form for an existing one
- `update`: validate and save
- `destroy`: delete

`route.resource('/posts', posts)` in `routes/web.ts` registers whichever of them the file exports, with the parameter `{post}`.

When an operation is not one of the seven, make it a resource of its own rather than adding a verb, routed under the record it acts on. Publishing a post is `app/http/handlers/published-posts.ts` with `store` (publish) and `destroy` (unpublish):

```ts
route.post('/posts/{post}/publication', publishedPosts.store)
route.delete('/posts/{post}/publication', publishedPosts.destroy)
```

Its handlers load the post with `Post.fromRoute(request, 'post')` and authorize with their own ability (`PostPolicy.publish`, see the `auth-and-authorization` skill). Pages link to them by the file's name: `routes.publishedPosts.store({ post: post.id })`. Resending an invitation is `invitation-resends.ts` with `store`, on `/invitations/{invitation}/resend`.

### Thin handlers

A handler reads like a summary of the exchange:

1. Load the record: `Post.fromRoute(request, 'post')` (a 404 when there is none).
2. Authorize: `await authorize(PostPolicy.update, post)`.
3. Validate: `await request.validate(UpdatePost(post))`.
4. Do the work: a model call, or an action function.
5. Respond: `inertia.render(…)` for a page, `redirectRoute(…)` after a change, `json(…)` for an API.

```ts
import { auth, authorize, can } from 'mimarjs/auth'
import type { HttpRequest } from 'mimarjs/http'
import { inertia } from 'mimarjs/inertia'
import { redirectRoute } from 'mimarjs/routing'
import { input, v } from 'mimarjs/validation'
import { Post } from 'app/models/post'
import { PostPolicy } from 'app/policies/post-policy'

const fields = {
    title: v.string().required().max(255),
    body: v.string().required(),
}
const StorePost = input(fields).authorize(() => can(PostPolicy.create))
const UpdatePost = (post: Post) => input(fields).authorize(() => can(PostPolicy.update, post))

export async function index(_request: HttpRequest) {
    const posts = await Post.query().where('userId', auth.userOrFail().id).latest().paginate(20)
    return inertia.render('Posts/Index', { posts })
}

export async function store(request: HttpRequest) {
    const form = await request.validate(StorePost)
    const post = await Post.create({ ...form, userId: auth.userOrFail().id })
    return redirectRoute(show, { post }).with('status', 'Post created.')
}

export async function show(request: HttpRequest<{ post: string }>) {
    const post = await Post.query().with('user').fromRoute(request, 'post')
    await authorize(PostPolicy.view, post)
    return inertia.render('Posts/Show', { post, canEdit: await can(PostPolicy.update, post) })
}

export async function update(request: HttpRequest<{ post: string }>) {
    const post = await Post.fromRoute(request, 'post')
    await authorize(PostPolicy.update, post)
    await post.update(await request.validate(UpdatePost(post)))
    return redirectRoute(show, { post }).with('status', 'Post saved.')
}
```

`HttpRequest<{ post: string }>` declares the route parameters, and the router checks that the path supplies them. Links come from handlers: `route(show, { post })` gives `/posts/42` and `redirectRoute(show, { post })` redirects there. Routes have no names.

`npx mimar make:handler posts --resource` writes the seven actions and prints the line for `routes/web.ts`. Its stubs return server-rendered HTML (`view(() => html…)`). In this application, pages are Inertia components, so replace those bodies with `inertia.render('Posts/Index', { … })` and write the pages (see the `inertia-frontend` skill).

### Action functions

When work takes several steps, or a handler and a command both need it, write a plain async function in `app/actions/`:

```ts
// app/actions/posts.ts
import { now } from 'mimarjs'
import type { Post } from 'app/models/post'

export async function publish(post: Post): Promise<Post> {
    await post.update({ publishedAt: now() })
    return post
}
```

The handler calls `await publish(post)`. Do not wrap the function in a class.

## 4. The container, providers and settings

- Bind a service in `app/providers/app-service-provider.ts` (`register(app) { app.singleton(Billing, () => new Billing(…)) }`) and read it with `resolve(Billing)` from `mimarjs`. Tests replace it with `app.swap(Billing, fake)`. See `container.md`, `providers.md`.
- Settings come from `.env` through `config/` files: `export const services = defineConfig((env) => ({ stripe: { key: env.required('STRIPE_KEY') } }))`, read with `config(services).stripe.key`. Never read `process.env` in application code. The framework's own settings are environment variables listed in `configuration.md`. Add new variables to `.env.example`.
- `bootstrap/app.ts` wires the application: users (`withAuth`), route files (`withRouting`), middleware (`withMiddleware`) and providers (`withProviders`).

## 5. Idioms

- Time: `now()` and `today()` from `mimarjs`, values are `Temporal` (`Temporal.Instant` for timestamps). Never use `Date`: tests freeze and move the clock. Durations are strings: `'5 minutes'`, `'1 hour'`.
- Imports of your own files: `app/models/post`, `app/http/handlers/posts`, `app/config/services`, without `.ts`. Framework imports by subpath: `mimarjs/http`, `mimarjs/model`, `mimarjs/auth`.
- Errors that become responses: `abort(404)` and `abortUnless(condition, 403)` from `mimarjs`, `ModelNotFoundError` (from `findOrFail` and `fromRoute`), `ValidationError.withMessages({ field: 'message' })`, and the policy's `deny()` and `denyAsNotFound()`. See `errors.md`.
- Raw SQL only through the `sql` tag from `mimarjs/db` (`database.md`), which binds every value. Never put user input into SQL text, and allow-list user-chosen sort columns.
- `npx mimar route:list` shows the routes; `npx mimar model:show Post` shows a model and its table; `npx mimar list` shows every command.
