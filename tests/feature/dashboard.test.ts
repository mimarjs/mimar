import { users } from 'app/database/factories/user'
import { test } from 'app/tests/setup'

test('a verified user sees the dashboard', async (app) => {
    const user = await app.create(users)
    const response = await app.actingAs(user).get('/dashboard')
    response.assertOk().assertInertia('Dashboard', (page) => page.where('auth.user.name', user.name))
})
