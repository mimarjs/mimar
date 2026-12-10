import { defineConfig } from 'mimarjs'

// The database connections, and the one used when none is named. Each setting is read from the variable beside it.
// When the variable is not set, the framework's default applies, so a new default in a later Mimar reaches this
// application too. This file changes nothing until you edit the function below: set a value there in code, or add
// what no variable can express.
//
// `npx mimar config:show database` prints the values in use, and `npx mimar docs database` is the guide.
//
// Setting                               Variable              Default
// ------------------------------------  --------------------  -------
// default                               —                     default
// connections.default.driver            DB_CONNECTION         sqlite, or DATABASE_URL's scheme
// connections.default.url               DATABASE_URL          unset
// connections.default.host              DB_HOST               unset: the driver's
// connections.default.port              DB_PORT               unset: the driver's
// connections.default.database          DB_DATABASE           unset: the driver's
// connections.default.username          DB_USERNAME           unset: the driver's
// connections.default.password          DB_PASSWORD           unset
// connections.default.poolMax           DB_POOL_MAX           10
// connections.default.poolTimeout       DB_POOL_TIMEOUT       10 seconds
// connections.default.statementTimeout  DB_STATEMENT_TIMEOUT  30 seconds
// connections.default.ssl               DB_SSL                prefer for a remote host, disable for this machine
export default defineConfig('database', (database, env) => {
    // A second connection, used with db.connection('analytics'):
    // database.connections.analytics = { url: env.required('ANALYTICS_DATABASE_URL') }
})
