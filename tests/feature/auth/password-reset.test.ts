import assert from 'node:assert/strict'
import { mail, ResetPasswordMail } from 'mimarjs/mail'
import { users } from 'app/database/factories/user'
import { test } from 'app/tests/setup'
import { browser, resetLink, signIn } from 'app/tests/support'

const status = 'If an account has that address, a link to reset its password is on its way.'

test('a reset link goes to the account’s address, and the answer does not tell which addresses have an account', async (app) => {
    const sent = mail.fake()
    await app.create(users, { email: 'ada@example.com' })
    ;(await app.get('/forgot-password')).assertOk().assertInertia('Auth/ForgotPassword')
    ;(await app.post('/forgot-password', { form: { email: 'Ada@example.com' } }))
        .assertRedirect('/forgot-password')
        .assertFlash('status', status)
    ;(await app.post('/forgot-password', { form: { email: 'nobody@example.com' } }))
        .assertRedirect('/forgot-password')
        .assertFlash('status', status)
    sent.assertSentTimes(ResetPasswordMail, 1)
    assert.ok(sent.sent(ResetPasswordMail)[0]?.hasTo('ada@example.com'))
    ;(await app.get('/forgot-password')).assertInertia('Auth/ForgotPassword', (page) => page.where('flash.status', status))
})

test('the link sets a new password once, and signs out every other device', async (app) => {
    app.freezeTime()
    const sent = mail.fake()
    await app.create(users, { email: 'ada@example.com' })
    const laptop = browser(app)
    await signIn(laptop, 'ada@example.com')
    await app.post('/forgot-password', { form: { email: 'ada@example.com' } })
    const link = resetLink(sent)
    const token = new URL(link, 'http://localhost').pathname.split('/').at(-1)!
    ;(await app.get(link))
        .assertOk()
        .assertInertia('Auth/ResetPassword', (page) => page.where('token', token).where('email', 'ada@example.com'))

    const form = { token, email: 'ada@example.com', password: 'a-new-password', passwordConfirmation: 'a-new-password' }
    const reset = await app.put('/reset-password', { form })
    reset.assertRedirect('/login').assertFlash('status', 'Your password has been changed. Sign in with the new one.')
    await signIn(app, 'ada@example.com', 'a-new-password')
    ;(await laptop.get('/dashboard')).assertRedirect('/login')

    // Used once, the token is gone.
    const again = await browser(app).put('/reset-password', {
        form: { ...form, password: 'third-password', passwordConfirmation: 'third-password' },
    })
    again.assertInvalid({ email: 'This password reset token is invalid.' })
})

test('a wrong token, another address, or a link older than an hour does not reset the password', async (app) => {
    app.freezeTime()
    const sent = mail.fake()
    await app.create(users, { email: 'ada@example.com' })
    await app.post('/forgot-password', { form: { email: 'ada@example.com' } })
    const token = new URL(resetLink(sent), 'http://localhost').pathname.split('/').at(-1)!
    const reset = (fields: { token: string; email: string }) =>
        app.put('/reset-password', { form: { ...fields, password: 'a-new-password', passwordConfirmation: 'a-new-password' } })
    const message = { email: 'This password reset token is invalid.' }
    ;(await reset({ token: `${token.slice(0, -1)}${token.endsWith('A') ? 'B' : 'A'}`, email: 'ada@example.com' })).assertInvalid(message)
    ;(await reset({ token, email: 'nobody@example.com' })).assertInvalid(message)
    app.travel('61 minutes')
    ;(await reset({ token, email: 'ada@example.com' })).assertInvalid(message)
})
