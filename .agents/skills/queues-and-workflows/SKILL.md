---

name: queues-and-workflows
description: Moves work out of the request in a Mimar application with queued jobs, events and listeners, scheduled tasks, durable workflows, the cache and locks. Use when work is slow or calls another service, must be retried, must run at set times, reacts to something that happened, takes several steps over minutes or days, or when a slow read should be cached.
---

# Queues, events, the schedule, workflows and the cache

The guides: `queues.md`, `events.md`, `scheduling.md`, `workflows.md`, `cache.md` (locks included) and `redis.md` (`npx mimar docs --path`).

## Which one

| The work                                                          | Use                                                  |
| ----------------------------------------------------------------- | ---------------------------------------------------- |
| Slow, or calls another service: mail, a webhook, a file to build  | A job, dispatched from the handler or action         |
| Several parts of the application react to one thing that happened | An event, with one listener per reaction             |
| At set times: nightly, hourly, on weekday mornings                | A task in `app/console/schedule.ts`                  |
| A process of steps over hours or days, each done once             | A workflow in `app/workflows/`                       |
| A slow read that many requests repeat                             | `cache.remember()`, cleared when the data changes    |
| One process at a time                                             | `cache.lock()`, or `withoutOverlapping()` for a task |

## Jobs

`npx mimar make:job notify-author --name=comments.notify-author` writes `app/jobs/notify-author.ts`, where jobs are found:

```ts
import { mail } from 'mimarjs/mail'
import { defineJob } from 'mimarjs/queue'
import { NewCommentMail } from 'app/mail/new-comment'
import { Comment } from 'app/models/comment'

export const NotifyAuthor = defineJob({
    name: 'comments.notify-author',
    tries: 3,
    backoff: '1 minute',
    async handle({ commentId }: { commentId: number }) {
        const comment = await Comment.query().with('post.author').find(commentId)
        if (comment === null) return // deleted before the worker came to it
        await mail.to(comment.post.author).send(NewCommentMail.with({ title: comment.post.title }))
    },
})
```

```ts
await NotifyAuthor.dispatch({ commentId: comment.id })
```

- The `name` is stored with every queued job: write it out, and never rename a job while jobs wait under the old name.
- The payload is plain data: numbers, strings, booleans, arrays, plain objects and `Temporal` values. Pass a model's `id` and load the row in `handle`. A model in a payload is refused at dispatch.
- A job runs with no signed-in user: put the user's id in the payload.
- Inside a database transaction, the job is queued when the transaction commits, and dropped if it rolls back.
- Throwing fails the attempt, and `tries` and `backoff` retry it. `job.release('1 minute')` (the second argument of `handle`) tries again later; `failed(payload, error)` runs once, when the job fails for good. Give jobs that call other services `tries` and a `backoff`.
- `QUEUE_CONNECTION` is `sync` until a database is configured, and in tests: `dispatch` runs the job at once. With a database it is `database`. Then the `jobs` and `failed_jobs` tables come from a migration that calls `await queue.createTables()` (`npx mimar make:migration create_queue_tables`, then replace its body), and a worker runs the jobs: `npx mimar queue:work`, or `npm run dev`, which runs one beside the server.
- `npx mimar queue:failed` lists the jobs that failed for good, and `queue:retry <id>` queues one again. Jobs are definitions with a name: no closures as jobs, and no queue events to listen to.

## Events

`npx mimar make:event comment-added --name=comments.added` and `npx mimar make:listener notify-author --event=comment-added` write `app/events/comment-added.ts` and `app/listeners/notify-author.ts`:

```ts
// app/events/comment-added.ts
import { defineEvent } from 'mimarjs/events'

export const CommentAdded = defineEvent<{ commentId: number }>('comments.added')
```

```ts
// app/listeners/notify-author.ts
import { listen } from 'mimarjs/events'
import { CommentAdded } from 'app/events/comment-added'
import { NotifyAuthor } from 'app/jobs/notify-author'

export const notifyAuthor = listen(CommentAdded, ({ commentId }) => NotifyAuthor.dispatch({ commentId }))
```

- **Each listener is its own export.** A file may hold several, but listeners gathered in an array or an object are not found.
- Payloads are plain data, as for jobs. `await CommentAdded.dispatch({ commentId: comment.id })`.
- Listeners run one after another; the first that throws stops the rest, and its error reaches the dispatcher. A listener that is slow or may fail takes `{ queue: true, tries: 3 }` as its third argument and runs on a worker.
- Inside a transaction, a dispatch waits for the commit, and is dropped if it rolls back.
- Each model has the events `Post.created`, `Post.updated` and `Post.deleted`, after `create()`, `row.update()` and `row.delete()`; the payload holds the row as `model`. Writes on a query (`Post.query().update(…)`) dispatch none. Their listeners cannot be queued: listen inline, and dispatch a job with `model.id` for slow work.

## Scheduled tasks

The schedule is `app/console/schedule.ts`:

```ts
import { defineSchedule } from 'mimarjs/schedule'
import { pruneDrafts } from 'app/console/commands/prune-drafts'
import { BuildSitemap } from 'app/jobs/build-sitemap'

async function refreshRates() {
    // fetch the rates and cache them
}

export const schedule = defineSchedule((schedule) => {
    schedule
        .command(pruneDrafts, { args: ['--days=90'] })
        .dailyAt('03:00')
        .withoutOverlapping()
    schedule.job(BuildSitemap, { full: false }).hourly()
    schedule.call('refresh-rates', refreshRates).everyFiveMinutes().between('08:00', '20:00')
})
```

- A command is given by its definition (made by `defineCommand`), a job with its payload, a function with a name, a program with `schedule.exec('pg_dump', [...])`, which runs no shell.
- Frequencies: `everyMinute()` to `everyThirtyMinutes()`, `hourly()`, `hourlyAt(17)`, `daily()`, `dailyAt('13:00')`, `weekly()`, `weeklyOn('monday', '08:00')`, `monthly()`, `cron('*/20 9-17 * * 1-5')`. Constraints: `weekdays()`, `between('09:00', '17:00')`, `when(check)`, `environments('production')`, `timezone('Europe/Paris')`. Times are read in `APP_TIMEZONE`.
- `withoutOverlapping()` skips a run while the last one is still going; `onOneServer()` runs a task on one server when several run the schedule. Both keep their locks in the cache, so `CACHE_STORE` must be `database` or `redis`.
- Work that takes long belongs on a queue: schedule a job rather than doing it in the task.
- On a server, cron runs `npx mimar schedule:run` every minute. While developing, `npx mimar schedule:work` runs it; `npm run dev` does not. `npx mimar schedule:list` shows when each task runs next, and `schedule:test <name>` runs one now.

## Workflows

A workflow is a process of several steps that may take days: charge, wait for the payment to settle, ship, mail. It runs on the queue workers and saves each step's result, so a deploy, a crash or a failing service never makes it do a step twice. `npx mimar make:workflow onboard-user --name=users.onboard` writes `app/workflows/onboard-user.ts`:

```ts
import { mail } from 'mimarjs/mail'
import { defineWorkflow } from 'mimarjs/workflow'
import { TipsMail } from 'app/mail/tips'
import { WelcomeMail } from 'app/mail/welcome'
import { User } from 'app/models/user'

export const OnboardUser = defineWorkflow('users.onboard', async (run, input: { userId: number }) => {
    await run.step('send the welcome mail', async () => {
        const user = await User.findOrFail(input.userId)
        await mail.to(user).send(WelcomeMail.with({ name: user.name }))
    })
    await run.sleep('3 days')
    await run.step('send the tips', async () => {
        const user = await User.findOrFail(input.userId)
        await mail.to(user).send(TipsMail.with({ name: user.name }))
    })
})
```

```ts
await OnboardUser.start({ userId: user.id })
```

- **The function runs again from the top on every advance**, and each `run.step()` that has a saved result returns it without running. So everything with a side effect or a changing answer goes in a step: queries, mail, jobs, HTTP calls, files, `now()`, random values. Code outside steps decides only from the input and what `run.*` returns; the framework refuses I/O there, and tests replay each advance to catch the rest.
- Step names are unique within a run, and the workflow's name is stored with every run: keep both when you edit a workflow that has runs in flight (`workflows.md` has a table of safe changes).
- `run.sleep('3 days')` waits without holding a worker. `run.waitFor(token, { timeout: '7 days' })` waits for a value that a handler gives with `workflow.resume(token, value)`, such as a manager's approval; a token comes from `defineToken<{ approved: boolean }>('expenses.decided')`, made per record (`expenseDecided(expense.id)`). The input and every step's result are plain data, as a job's payload.
- Setting up the first workflow: a migration that calls `await workflow.createTables()` (`workflow` from `mimarjs/workflow`), a queue connection that is not `sync` (see Jobs above), and these two tasks in `app/console/schedule.ts`, which move on runs a crashed worker left behind and delete old ones:

```ts
import { defineSchedule } from 'mimarjs/schedule'
import { workflowPrune, workflowRecover } from 'mimarjs/workflow'

export const schedule = defineSchedule((schedule) => {
    schedule.command(workflowRecover).everyFiveMinutes()
    schedule.command(workflowPrune, { args: ['--hours=72'] }).daily()
})
```

- `npx mimar workflow:list`, `workflow:show <id>`, `workflow:retry <id>` and `workflow:cancel <id>` inspect and steer runs.

## Cache and locks

```ts
import { cache } from 'mimarjs/cache'

const stats = await cache.remember('stats:authors', '10 minutes', async () => {
    const rows = await authorStats() // a slow query
    return rows.map((row) => ({ name: row.name, posts: row.posts }))
})
```

- Every ttl is written out: `'30s'`, `'10 minutes'`, `'1 day'`. There is no default.
- The cache keeps plain data. A model is refused: cache the fields you need, or ids, and load rows when you read them back.
- Clear a cached value when what it shows changes, from a model-event listener: `listen(Post.created, () => cache.forget('stats:authors'))`, each listener its own export. For many keys at once (pages, filters), put a version in the key, `posts:list:${await cache.get('posts:version')}:…`, and `cache.increment('posts:version')` in the listeners.
- `cache.lock('reports:monthly', '10 minutes').get(work)` runs `work` only if no other process holds the lock, and gives `false` when one does.
- `CACHE_STORE` is `memory` by default, which each process keeps to itself. For several processes (workers, the scheduler, servers) use `database`, with a migration that calls `await cache.createTables()`, or `redis`.
- No cache tags, and no `rememberForever`: use `cache.forever()`.

## Testing

```ts
import { mail } from 'mimarjs/mail'
import { queue } from 'mimarjs/queue'
import { NotifyAuthor } from 'app/jobs/notify-author'
import { NewCommentMail } from 'app/mail/new-comment'
import { test } from 'app/tests/setup'

test('a comment queues the mail to the author', async (app) => {
    const queued = queue.fake([NotifyAuthor])
    // … post the comment
    queued.assertDispatched(NotifyAuthor, (payload) => payload.commentId > 0)
})

test('a worker sends the mail', { env: { QUEUE_CONNECTION: 'database' } }, async (app) => {
    const sent = mail.fake()
    // … post the comment
    sent.assertNothingSent()
    await app.work({ stopWhenEmpty: true })
    sent.assertSentTimes(NewCommentMail, 1)
})
```

- Tests run jobs on `sync`, as they are dispatched, so a feature test sees what a job does. `queue.fake()` catches every job instead, `queue.fake([NotifyAuthor])` only those, and `assertDispatched`, `assertNotDispatched` and `assertNothingDispatched` check them.
- `events.fake()` catches events the same way: `fired.assertDispatched(CommentAdded, (payload) => …)`.
- With `QUEUE_CONNECTION: 'database'` in the test's environment, jobs wait in the `jobs` table and `await app.work({ stopWhenEmpty: true })` runs them.
- `await app.runSchedule('2026-06-01T03:00:00Z')` runs the tasks due at that instant and gives their names.
- `const run = await app.runWorkflow(OnboardUser, { userId: user.id })` runs a workflow in the test until it ends or waits; `app.travel('3 days')` then `await run.advance()` moves it on, and `run.assertCompleted()`, `assertSleeping()`, `assertWaitingFor(token)`, `assertStepRan('send the tips')` check it. `workflow.fake()` records starts instead: `started.assertStarted(OnboardUser, (input) => input.userId === user.id)`.
- Each test has its own `memory` cache. `app.travel('11 minutes')` makes an entry expire.
