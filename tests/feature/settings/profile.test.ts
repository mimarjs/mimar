import assert from 'node:assert/strict'
import { mail, VerifyEmailMail } from 'mimarjs/mail'
import { unverified, users } from 'app/database/factories/user'
import { User } from 'app/models/user'
import { test } from 'app/tests/setup'

test('the profile page is for signed-in users, verified or not', async (app) => {
    ;(await app.get('/settings/profile')).assertRedirect('/login')
    const user = await app.create(unverified)
    ;(await app.actingAs(user).get('/settings/profile'))
        .assertOk()
        .assertInertia('Settings/Profile', (page) => page.where('auth.user.email', user.email))
})

test('saving the name keeps the address verified', async (app) => {
    const sent = mail.fake()
    const user = await app.create(users, { email: 'ada@example.com' })
    const response = await app
        .actingAs(user)
        .from('/settings/profile')
        .patch('/settings/profile', { form: { name: 'Ada King', email: 'ada@example.com' } })
    response.assertRedirect('/settings/profile').assertFlash('status', 'Your profile has been saved.')
    const saved = await User.findOrFail(user.id)
    assert.equal(saved.name, 'Ada King')
    assert.ok(saved.hasVerifiedEmail())
    sent.assertNothingSent()
})

test('a new address must be verified again, and a link is mailed to it', async (app) => {
    const sent = mail.fake()
    const user = await app.create(users, { email: 'ada@example.com' })
    const response = await app.actingAs(user).patch('/settings/profile', { form: { name: user.name, email: 'Ada@Lovelace.example' } })
    response.assertRedirect().assertFlash('status', 'Your profile has been saved. Open the link we sent to your new address to verify it.')
    const saved = await User.findOrFail(user.id)
    assert.equal(saved.email, 'ada@lovelace.example')
    assert.equal(saved.emailVerifiedAt, null)
    sent.assertSentTimes(VerifyEmailMail, 1)
    assert.ok(sent.sent(VerifyEmailMail)[0]?.hasTo('ada@lovelace.example'))
})

test('the address may not be another account’s, and a name is required', async (app) => {
    await app.create(users, { email: 'grace@example.com' })
    const user = await app.create(users, { email: 'ada@example.com' })
    const response = await app.actingAs(user).patch('/settings/profile', { form: { name: '', email: 'GRACE@example.com' } })
    response.assertInvalid({ name: 'required', email: 'already been taken' })
    assert.equal((await User.findOrFail(user.id)).email, 'ada@example.com')
})

test('deleting the account takes its password, then signs out', async (app) => {
    const user = await app.create(users)
    ;(await app.actingAs(user).delete('/settings/profile', { form: { password: 'wrong-password' } })).assertInvalid({
        password: 'The password is incorrect.',
    })
    await app.assertModelExists(user)

    const response = await app.actingAs(user).delete('/settings/profile', { form: { password: 'password' } })
    response.assertRedirect('/')
    await app.assertGuest()
    await app.assertModelMissing(user)
})
