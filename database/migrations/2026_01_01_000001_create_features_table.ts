import { feature } from 'mimarjs/feature'
import { defineMigration } from 'mimarjs/schema'

// The stored values of feature flags (app/features/), for FEATURE_STORE=database: the default with a database.
export default defineMigration(async () => {
    await feature.createTable()
})
