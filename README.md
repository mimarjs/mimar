# Mimar application

The application `npx create-mimar@latest` makes: a [Mimar](https://github.com/mimarjs/framework) server with React pages
through Inertia, Tailwind CSS and server-side rendering, a welcome page and an error page. Everything here is yours to
change.

For sign-up and sign-in, password reset, email verification and account settings from the start, use the React starter
kit, [mimarjs/react-starter-kit](https://github.com/mimarjs/react-starter-kit):
`npx create-mimar@latest my-app --starter react`.

## Starting

```sh
npm install
cp .env.example .env
npx mimar key:generate
npx mimar migrate
npm run dev
```

`npm run dev` runs the server, Vite and the route types together, and restarts the server when its code changes. Open
http://localhost:8000.

| Command         | Does                                                                     |
| --------------- | ------------------------------------------------------------------------ |
| `npm run dev`   | The server, Vite's development server, and the route types for the pages |
| `npm test`      | The tests in `tests/`                                                    |
| `npm run check` | Writes the route types, type-checks the server and the pages, and lints  |
| `npm run build` | The browser's assets and the server-rendering bundle                     |
| `npm start`     | The server, for production                                               |

An API for a mobile app or another client: `npx mimar install:api` adds bearer tokens, `routes/api.ts` under `/api`, and
their tests.

The guides for the installed version of the framework are in `node_modules/mimarjs/docs`; `npx mimar docs` lists them.

## Deploying

The `Dockerfile` builds one image for every process, and `compose.yaml` runs it as the server, a queue worker and the
scheduler, with PostgreSQL:

```sh
docker compose run --rm web node main.ts migrate --force
docker compose up
```

`npx mimar docs deployment` covers the release steps, a server without containers, and hardening.

## License

MIT
