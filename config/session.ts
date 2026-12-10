import { defineConfig } from 'mimarjs'

// Where sessions are kept, how long they last, and their cookie. Each setting is read from the variable beside it.
// When the variable is not set, the framework's default applies, so a new default in a later Mimar reaches this
// application too. This file changes nothing until you edit the function below: set a value there in code, or add
// what no variable can express.
//
// `npx mimar config:show session` prints the values in use, and `npx mimar docs session` is the guide.
//
// Setting        Variable                 Default
// -------------  -----------------------  -------
// driver         SESSION_DRIVER           database
// lifetime       SESSION_LIFETIME         2 hours
// expireOnClose  SESSION_EXPIRE_ON_CLOSE  false
// cookie         SESSION_COOKIE           APP_NAME in kebab case, then -session
// domain         SESSION_DOMAIN           unset
// path           SESSION_PATH             /
// secure         SESSION_SECURE_COOKIE    true when APP_URL starts with https:
// sameSite       SESSION_SAME_SITE        lax
// files          —                        storage/framework/sessions
// connection     SESSION_CONNECTION       unset: the default database or Redis connection
// table          SESSION_TABLE            sessions
export default defineConfig('session', (session, env) => {
    // Keep idle sessions for 8 hours unless SESSION_LIFETIME says otherwise:
    // session.lifetime = env.duration('SESSION_LIFETIME', '8 hours')
})
