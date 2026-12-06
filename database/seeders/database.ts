import { defineSeeder } from 'mimarjs/factory'
import { users } from 'app/database/factories/user'

/** Sign in as test@example.com with the password “password”. */
export const database = defineSeeder('database', async () => {
    await users.create({ name: 'Test User', email: 'test@example.com' })
})
