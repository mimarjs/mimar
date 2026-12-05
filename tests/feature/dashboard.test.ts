import { unverified, users } from 'app/database/factories/user'
import { test } from 'app/tests/setup'

test('a verified user sees the dashboard', async (app) => {
    const user = await app.create(users)
    const response = await app.actingAs(user).get('/dashboard')
    response.assertOk().assertInertia('Dashboard', (page) => page.where('auth.user.name', user.name))
})

test('a guest is sent to sign in, and an unverified user to verify their address', async (app) => {
    ;(await app.get('/dashboard')).assertRedirect('/login')
    const user = await app.create(unverified)
    ;(await app.actingAs(user).get('/dashboard')).assertRedirect('/verify-email')
})
