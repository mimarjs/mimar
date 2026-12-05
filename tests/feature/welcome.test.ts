import { users } from 'app/database/factories/user'
import { test } from 'app/tests/setup'

test('the welcome page renders for a guest, with the name from APP_NAME', { env: { APP_NAME: 'Corner Shop' } }, async (app) => {
    const response = await app.get('/')
    response.assertOk().assertInertia('Welcome', (page) => page.where('auth.user', null).where('name', 'Corner Shop'))
})

test('the welcome page knows who is signed in', async (app) => {
    const user = await app.create(users)
    const response = await app.actingAs(user).get('/')
    response.assertInertia('Welcome', (page) => page.where('auth.user.email', user.email).missing('auth.user.password'))
})

// In debug mode, as .env has it while developing, an error shows its details instead.
test('outside debug mode, an unknown address renders the error page', { env: { APP_DEBUG: 'false' } }, async (app) => {
    const response = await app.get('/nowhere')
    response.assertNotFound().assertInertia('Error', (page) => page.where('status', 404))
})
