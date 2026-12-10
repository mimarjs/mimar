---

name: testing-mimar-apps
description: Writes focused feature tests for a Mimar application with the test client, factories, database assertions, Inertia assertions and fakes. Use when adding or changing tests under tests/, or when checking that a change works.
---

# Testing Mimar applications

The guides: `testing.md` (requests, assertions, time), `database-testing.md` (factories in tests, database assertions), and the "Testing" section of `inertia.md`, `authentication.md`, `authorization.md`, `verification.md` and `passwords.md` (`npx mimar docs --path`).

## How the tests run

- `npm test` runs every `tests/**/*.test.ts` file on Node's test runner, with `APP_ENV=testing`. `npx mimar test tests/feature/posts.test.ts` runs one file, and `--filter="drafts"` runs the tests whose name matches.
- `tests/setup.ts` exports `test`, made by `defineTests(app, …)`, with the test environment (sessions in memory, low hashing cost, pages without a Vite build). Every test gets its own copy of the application, and `refreshDatabase: true` runs each test in a transaction on its own database, rolled back at the end. Never clean tables or create them in a test: tables come from the migrations.
- Put feature tests in `tests/feature/<resource>.test.ts`, as `tests/feature/welcome.test.ts` is. Import `test` from `app/tests/setup` and assertions from `node:assert/strict`.
- Test the application, not the framework: no tests that routing, validation rules or middleware work in general.

## The checklist for each endpoint

For every route that shows or changes data, cover:

1. A guest: 401 (`assertUnauthorized()`) while the application has no sign-in page, and from the API; once `auth.pages` names one, pages redirect there (`assertRedirect('/login')`).
2. Another user: 403, or 404 when they must not learn the record exists.
3. Invalid input: the error on the expected field, and nothing written.
4. The work done: the response or redirect, the rows in the database, and side effects such as mail.

```ts
import assert from 'node:assert/strict'
import { drafts, posts } from 'app/database/factories/post'
import { users } from 'app/database/factories/user'
import { Post } from 'app/models/post'
import { test } from 'app/tests/setup'

test('guests may not see or write posts', async (app) => {
    ;(await app.get('/posts')).assertUnauthorized()
    ;(await app.post('/posts', { form: { title: 'Hello', body: 'World' } })).assertUnauthorized()
})

test('a user sees their own posts, not anyone else’s', async (app) => {
    const [ada, grace] = [await app.create(users), await app.create(users)]
    await app.create(posts.for('user', ada).count(3))
    await app.create(posts.for('user', grace))
    ;(await app.actingAs(ada).get('/posts')).assertOk().assertInertia('Posts/Index', (page) => page.has('posts.data', 3))
})

test('another user’s draft does not exist for them, and they cannot change a published post', async (app) => {
    const [author, other] = [await app.create(users), await app.create(users)]
    const draft = await app.create(drafts, { userId: author.id })
    const published = await app.create(posts, { userId: author.id })
    ;(await app.actingAs(other).get(`/posts/${draft.id}`)).assertNotFound()
    ;(await app.actingAs(other).patch(`/posts/${published.id}`, { form: { title: 'Mine', body: 'Now' } })).assertNotFound()
    await app.assertDatabaseHas(Post, { id: published.id, title: published.title })
})

test('a post needs a title and a body', async (app) => {
    const user = await app.create(users)
    const response = await app
        .actingAs(user)
        .from('/posts/create')
        .post('/posts', { form: { title: '', body: '' } })
    response.assertRedirect('/posts/create').assertInvalid({ title: 'required', body: 'required' })
    await app.assertDatabaseCount(Post, 0)
})

test('a user writes a post', async (app) => {
    const user = await app.create(users)
    const response = await app.actingAs(user).post('/posts', { form: { title: 'Hello', body: 'World' } })
    const post = await Post.query().where('userId', user.id).firstOrFail()
    response.assertRedirect(`/posts/${post.id}`).assertFlash('status', 'Post created.')
    assert.equal(post.body, 'World')
})
```

## Requests

- `app.get(path)`, `post`, `put`, `patch`, `delete`, with `{ form }` for browser forms, `{ json }` for JSON, `{ query }`, `{ headers }`.
- `app.actingAs(user)` is a client signed in as `user`. `app.from('/posts/create')` sets the page a failed form is sent back to. `app.withToken(token)` sends a bearer token (API routes).
- A client keeps its cookies, so a session carries across its requests. `actingAs` is enough for every test but one of a sign-in form itself, which posts the form.
- Pages: `response.assertInertia('Posts/Show', (page) => page.where('post.title', 'Hello').has('comments', 2).missing('draft'))`.

## Assertions

| Assertion                                                                                                                                | Checks                                                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `assertOk()`, `assertCreated()`, `assertNoContent()`, `assertForbidden()`, `assertNotFound()`, `assertUnauthorized()`, `assertStatus(n)` | The status                                                                                               |
| `assertRedirect(path?)`                                                                                                                  | A redirect                                                                                               |
| `assertInvalid({ title: 'required' })`, `assertInvalid(['title'])`, `assertValid()`                                                      | Validation errors, flashed or as JSON; `{ title: 'required' }` checks that the message contains the text |
| `assertFlash('status', 'Post created.')`, `assertSessionHas(key)`                                                                        | The session after the request                                                                            |
| `assertJson(subset)`, `assertJsonPath('data.0.title', 'Hello')`                                                                          | A JSON body                                                                                              |
| `app.assertDatabaseHas(Post, { … })`, `assertDatabaseMissing`, `assertDatabaseCount(Post, n)`                                            | Rows, by the model's property names                                                                      |
| `app.assertAuthenticated(user?)`, `app.assertGuest()`                                                                                    | Who the client is signed in as                                                                           |

## Data

- Make rows with factories, inline in each test, so the test shows what it depends on: `app.create(users)`, `app.create(unverified)`, `app.create(posts, { userId: ada.id })`, `app.create(posts.for('user', ada).count(3))`.
- Never write ids into a test: use the created row's `id`, or find it (`Post.query().where('userId', user.id).firstOrFail()`).
- Every user from the factory has the password `password`.

## Fakes and time

- Mail: `const sent = mail.fake()` (from `mimarjs/mail`) before the request, then `sent.assertSentTimes(VerifyEmailMail, 1)` or `sent.assertNothingSent()`. Keep the handle in a variable.
- Other services: `tests/setup.ts` sets `preventStrayRequests: true`, so a request that no fake answers fails the test. `const rates = http.fake({ 'rates.example.com/*': http.response({ rates: {} }) })` (from `mimarjs/http-client`), then `rates.assertSent((request) => request.url.includes('base=EUR'))`.
- Notifications, files and feature flags: `notify.fake()` with `sent.assertSentTo(user, InvoicePaid)`; `const disk = storage.fake('public')` with `disk.assertExists(path)`, uploading `fakeFile.image('me.png', 200, 200)` from `mimarjs/testing`; `feature.fake({ 'new-dashboard': true })`.
- A service of your own: `const billing = app.swap(Billing, new FakeBilling())` in the test, or `register(app)` in `tests/setup.ts` for every test.
- Time: `app.freezeTime(Temporal.Instant.from('2026-06-01T12:00:00Z'))`, `app.travel('25 hours')`, `app.travelTo(instant)`. Never sleep.
- Commands: `(await app.command('app:send-digest')).assertSuccessful()`.
- Jobs, events, scheduled tasks and workflows: `queue.fake()`, `events.fake()`, `app.work()`, `app.runSchedule()`, `app.runWorkflow()` and `workflow.fake()`, in the `queues-and-workflows` skill.
