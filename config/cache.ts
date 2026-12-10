import { defineConfig } from 'mimarjs'

// The cache store, the prefix of its keys, and where each store keeps its entries. Each setting is read from the
// variable beside it. When the variable is not set, the framework's default applies, so a new default in a later
// Mimar reaches this application too. This file changes nothing until you edit the function below: set a value there
// in code, or add what no variable can express.
//
// `npx mimar config:show cache` prints the values in use, and `npx mimar docs cache` is the guide.
//
// Setting          Variable            Default
// ---------------  ------------------  -------
// store            CACHE_STORE         memory
// prefix           CACHE_PREFIX        APP_NAME in kebab case, then -cache-
// memoryLimit      CACHE_MEMORY_LIMIT  10000
// files            —                   storage/framework/cache
// connection       CACHE_CONNECTION    unset: the default database connection
// table            CACHE_TABLE         cache
// redisConnection  —                   cache
export default defineConfig('cache', (cache, env) => {
    // Keep more entries in the memory store:
    // cache.memoryLimit = env.number('CACHE_MEMORY_LIMIT', 50_000)
})
