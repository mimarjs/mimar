import assert from 'node:assert/strict'
import { mail, VerifyEmailMail } from 'mimarjs/mail'
import { users } from 'app/database/factories/user'
import { User } from 'app/models/user'
import { test } from 'app/tests/setup'

const ada = { name: 'Ada Lovelace', email: 'Ada@Example.com', password: 'correct-horse', passwordConfirmation: 'correct-horse' }

test('registering creates the account, signs it in and mails the link that verifies the address', async (app) => {
    const sent = mail.fake()
    ;(await app.get('/register')).assertOk().assertInertia('Auth/Register')
    const response = await app.post('/register', { form: ada })
    response.assertRedirect('/dashboard')
    const user = await User.query().where('email', 'ada@example.com').firstOrFail()
    assert.equal(user.name, 'Ada Lovelace')
    assert.equal(user.emailVerifiedAt, null)
    assert.notEqual(String(user.password), 'correct-horse')
    await app.assertAuthenticated(user)
    sent.assertSentTimes(VerifyEmailMail, 1)
    assert.ok(sent.sent(VerifyEmailMail)[0]?.hasTo('ada@example.com'))
    // The dashboard waits for the address to be verified.
    ;(await app.get('/dashboard')).assertRedirect('/verify-email')
})

test('registration refuses each bad field and a taken address in any case, and never sends a password back', async (app) => {
    await app.create(users, { email: 'grace@example.com' })
    await app.get('/register')
    const register = (form: Record<string, string>) => app.post('/register', { form })
    ;(await register({ name: '', email: 'not-an-address', password: 'short', passwordConfirmation: 'short' }))
        .assertRedirect('/register')
        .assertInvalid({ name: 'required', email: 'valid email', password: 'at least 8' })
    ;(await register({ ...ada, email: 'GRACE@example.com' })).assertInvalid({ email: 'already been taken' })
    ;(await register({ ...ada, passwordConfirmation: 'different' })).assertInvalid({ password: 'confirmation' })
    const page = await app.get('/register')
    page.assertInertia('Auth/Register', (page) =>
        page.where('errors.password', (message: unknown) => String(message).includes('confirmation')),
    )
    page.assertDontSee('correct-horse').assertDontSee('different')
    await app.assertDatabaseCount(User, 1)
    await app.assertGuest()
})

test('a signed-in user is sent from the registration page to the dashboard', async (app) => {
    const user = await app.create(users)
    ;(await app.actingAs(user).get('/register')).assertRedirect('/dashboard')
})
