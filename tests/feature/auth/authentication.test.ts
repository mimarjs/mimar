import { AuthManager } from 'mimarjs/auth'
import { users } from 'app/database/factories/user'
import { test } from 'app/tests/setup'

test('signing in goes back to the page the guest was sent from', async (app) => {
    const ada = await app.create(users, { email: 'ada@example.com' })
    ;(await app.get('/dashboard')).assertRedirect('/login')
    ;(await app.get('/login')).assertOk().assertInertia('Auth/Login', (page) => page.where('flash.status', null))
    ;(await app.post('/login', { form: { email: 'ADA@example.com', password: 'password' } })).assertRedirect('/dashboard')
    await app.assertAuthenticated(ada)
    ;(await app.get('/dashboard')).assertOk()
    // Signed in, the pages for guests send the user to the dashboard.
    for (const path of ['/login', '/register', '/forgot-password']) (await app.get(path)).assertRedirect('/dashboard')
})

test('a wrong password and an unknown address get the same answer, and the password is not sent back', async (app) => {
    await app.create(users, { email: 'ada@example.com' })
    await app.get('/login')
    const message = { email: 'These credentials do not match our records.' }
    const wrong = await app.post('/login', { form: { email: 'ada@example.com', password: 'wrong-password' } })
    wrong.assertRedirect('/login').assertInvalid(message)
    const unknown = await app.post('/login', { form: { email: 'nobody@example.com', password: 'wrong-password' } })
    unknown.assertRedirect('/login').assertInvalid(message)
    await app.assertGuest()
    ;(await app.get('/login')).assertDontSee('wrong-password')
})

test('after five wrong tries for an address, one more every 12 seconds, even with the right password', async (app) => {
    app.freezeTime(Temporal.Instant.from('2026-06-01T12:00:00Z'))
    await app.create(users, { email: 'ada@example.com' })
    const attempt = (password: string) => app.post('/login', { form: { email: 'ada@example.com', password } })
    for (let i = 0; i < 5; i++) (await attempt('wrong-password')).assertInvalid({ email: 'do not match' })
    ;(await attempt('password')).assertInvalid({ email: 'Too many attempts. Try again in 12 seconds.' })
    await app.assertGuest()
    app.travel('12 seconds')
    ;(await attempt('password')).assertRedirect('/dashboard')
    await app.assertAuthenticated()
})

test('“remember me” sets a long-lived cookie; signing out ends the session and clears it', async (app) => {
    await app.create(users, { email: 'ada@example.com' })
    const cookie = app.resolve(AuthManager).rememberCookie
    const remembered = await app.post('/login', { form: { email: 'ada@example.com', password: 'password', remember: 'on' } })
    remembered.assertRedirect('/dashboard').assertCookie(cookie)
    const out = await app.delete('/logout')
    out.assertRedirect('/').assertCookieExpired(cookie)
    await app.assertGuest()
    ;(await app.get('/dashboard')).assertRedirect('/login')
})
