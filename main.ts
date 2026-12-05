// The application's one entry point: `node main.ts` serves it, `node main.ts <command>` runs a command, and
// `npx mimar <command>` is the same with a shorter name.
import { app } from 'app/bootstrap/app'

await app.run()
