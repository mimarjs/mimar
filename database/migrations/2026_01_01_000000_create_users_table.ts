import { defineMigration, schema } from 'mimarjs/schema'
import { session } from 'mimarjs/session'

export default defineMigration(async () => {
    await schema.create('users', (table) => {
        table.id()
        table.string('name')
        table.string('email').unique()
        table.timestamp('email_verified_at').nullable()
        table.string('password')
        table.rememberToken()
        table.timestamps()
    })

    // The sessions of SESSION_DRIVER=database.
    await session.createTable()
})
