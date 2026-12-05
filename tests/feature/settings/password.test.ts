import { users } from 'app/database/factories/user'
import { test } from 'app/tests/setup'
import { browser, signIn } from 'app/tests/support'

test('the password page is for signed-in users', async (app) => {
    ;(await app.get('/settings/password')).assertRedirect('/login')
    const user = await app.create(users)
    ;(await app.actingAs(user).get('/settings/password')).assertOk().assertInertia('Settings/Password')
})

test('changing the password takes the current one; other devices are signed out, this one is not', async (app) => {
    await app.create(users, { email: 'ada@example.com' })
    const laptop = browser(app)
    await signIn(laptop, 'ada@example.com')
    await signIn(app, 'ada@example.com')

    const form = { currentPassword: 'password', password: 'a-new-password', passwordConfirmation: 'a-new-password' }
    const response = await app.from('/settings/password').put('/settings/password', { form })
    response.assertRedirect('/settings/password').assertFlash('status', 'Your password has been changed.')
    await app.assertAuthenticated()
    ;(await laptop.get('/dashboard')).assertRedirect('/login')
    await signIn(browser(app), 'ada@example.com', 'a-new-password')
})

test('a wrong current password, or a new one that does not match its confirmation, changes nothing', async (app) => {
    await app.create(users, { email: 'ada@example.com' })
    await signIn(app, 'ada@example.com')
    const change = (form: Record<string, string>) => app.put('/settings/password', { form })
    ;(
        await change({ currentPassword: 'wrong-password', password: 'a-new-password', passwordConfirmation: 'a-new-password' })
    ).assertInvalid({
        currentPassword: 'The password is incorrect.',
    })
    ;(await change({ currentPassword: 'password', password: 'a-new-password', passwordConfirmation: 'different' })).assertInvalid({
        password: 'confirmation',
    })
    await signIn(browser(app), 'ada@example.com', 'password')
})
