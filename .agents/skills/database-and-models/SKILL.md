---

name: database-and-models
description: Builds models, relationships, queries, migrations, factories and seeders in a Mimar application. Use when creating or changing files in app/models/, database/migrations/, database/factories/ or database/seeders/, or when querying the database.
---

# Database, models and migrations

The guides are the reference (`npx mimar docs --path`): `models.md`, `relationships.md`, `queries.md`, `pagination.md`, `migrations.md`, `factories.md`, `seeding.md` and `database.md`.

## Models

- `npx mimar make:model Post --migration --policy` writes `app/models/post.ts`, the migration that creates `posts` and `app/policies/post-policy.ts`. `npx mimar make:factory Post` writes `database/factories/post.ts`.
- A model declares its table and columns: `Model('posts', { … })`. Properties are camelCase and map to snake_case columns (`publishedAt` is `published_at`). Rows are typed from the declaration, so a misspelled column does not compile.
- Columns: `column.id()`, `foreignId()`, `string()`, `text()`, `integer()`, `boolean()`, `decimal()` (a string), `enum([...])`, `json<T>()`, `timestamp()` (a `Temporal.Instant`), `date()`, `password()`, `encrypted<T>()`, and `...column.timestamps()`. Modifiers: `.nullable()`, `.default()` (the database fills it), `.hidden()` (never sent to the browser).
- A model may have methods (`isPublished()`), but no constructor, fields, getters or setters.
- There is no `save()`, `fill()`, `$fillable` or assignment. Write with `Post.create({ … })`, which takes exactly the declared columns, and `post.update({ … })`, `post.delete()`, `post.increment('votes')`.
- Read with `Post.find(id)`, `Post.findOrFail(id)`, `Post.query()…get()`, `first()`, `firstOrFail()`, `pluck('title')`, and in handlers `Post.fromRoute(request, 'post')`, a 404 when there is no row. `Post.query().where('userId', user.id).fromRoute(request, 'post')` finds the row only among that query's rows.
- A model that appears in URLs by another column sets `static override routeKey = 'slug'`.

```ts
import { belongsTo, column, Model } from 'mimarjs/model'
import { User } from 'app/models/user'

export class Post extends Model('posts', {
    id: column.id(),
    userId: column.foreignId(),
    title: column.string(),
    body: column.text(),
    publishedAt: column.timestamp().nullable(),
    ...column.timestamps(),
}) {
    override relations() {
        return { user: belongsTo(() => User) }
    }

    isPublished(): boolean {
        return this.publishedAt !== null
    }
}
```

## Relationships

- Declare them in `relations()`: `belongsTo(() => User)`, `hasMany(() => Comment)`, `hasOne`, `belongsToMany(() => Tag)` (join table `posts_tags`), `hasManyThrough`. The other model goes in a function, so models can refer to each other in any order.
- **There is no lazy loading.** Reading `post.user` on a row that did not load it is a compile error. Load what you read: `Post.query().with('user', 'comments.user').get()`, or `await post.load('comments')`, which returns the row typed with the comments.
- Count without loading: `Post.query().withCount('comments')`. Query through a relationship: `user.related('posts').where(…)`, and write through it with `post.related('comments').create({ … })`.
- Always order a list (`latest()`, `orderBy('title')`), and paginate lists that grow: `Post.query().latest().paginate(20)` reads `?page=` from the request.

## Queries

- Model queries take property names and check value types: `where('votes', '>', 100)`, `whereNull('publishedAt')`, `whereIn('id', ids)`, `latest()`, `orderBy('title')`, `orderByDesc('votes')`, `limit(10)`.
- A reused condition is a scope, a plain function of the query: `export const published = (query: Query<typeof Post>) => query.whereNotNull('publishedAt')`, applied with `Post.query().scope(published)`.
- Updating and deleting many rows through a query needs a where clause: `Post.query().where('userId', id).delete()`.
- Raw SQL goes through the `sql` tag from `mimarjs/db`, which binds values. Never put user input into SQL text.

## Migrations

- `npx mimar make:migration create_posts_table` (or `add_slug_to_posts_table`) writes a file in `database/migrations/`. Fill it in, then `npx mimar migrate`. Tests migrate their own database.
- Migrations only go forward: there is no `down` and no rollback. Change a schema by adding a new migration. During development, before the migration is shared, you may edit it and run `npx mimar migrate:fresh`.
- Columns are `NOT NULL` unless `.nullable()`. Foreign keys: `table.foreignId('user_id').constrained().cascadeOnDelete()`.
- After a change, `npx mimar model:check` compares every model with its table.

```ts
import { defineMigration, schema } from 'mimarjs/schema'

export default defineMigration(async () => {
    await schema.create('posts', (table) => {
        table.id()
        table.foreignId('user_id').constrained().cascadeOnDelete()
        table.string('title')
        table.text('body')
        table.timestamp('published_at').nullable()
        table.timestamps()
        table.index(['user_id', 'published_at'])
    })
})
```

To change a table: `schema.alter('posts', (table) => { table.string('slug').nullable() })`, written by `make:migration add_slug_to_posts_table`.

## Factories and seeders

A factory per model, in `database/factories/<model>.ts`, exported by name. The definition leaves out `belongsTo` keys: the parent comes from `for()`, or from the parent's factory.

```ts
import { defineFactory } from 'mimarjs/factory'
import { Post } from 'app/models/post'

export const posts = defineFactory(Post, (fake) => ({
    title: fake.sentence(4),
    body: fake.paragraphs(2),
    publishedAt: fake.past('1 year'),
}))

export const drafts = posts.state({ publishedAt: null })
```

`make:factory` fills the required columns with guesses from their names and types (a `name` becomes a person's name, an enum a random value): check them, and add the nullable columns the tests need. A `column.date()` takes `fake.pastDate('1 year')` or `fake.futureDate('30 days')`.

Use them as `await posts.create()`, `posts.count(3).create()`, `posts.for('user', ada).create()`, `posts.create({ title: 'Hello' })`. The users factory (`database/factories/user.ts`) gives every user the password `password`; `unverified` makes users whose address is not verified.

`database/seeders/database.ts` is what `npx mimar db:seed` runs (`seeding.md`).
