import assert from 'node:assert/strict'
import { mail, VerifyEmailMail } from 'mimarjs/mail'
import { unverified, users } from 'app/database/factories/user'
import { User } from 'app/models/user'
import { test } from 'app/tests/setup'
import { browser, signIn, verificationLink } from 'app/tests/support'

test('an unverified user is asked to verify; the link verifies the address and goes on to the dashboard', async (app) => {
    app.freezeTime()
    const sent = mail.fake()
    const ada = await app.create(unverified, { email: 'ada@example.com' })
    await signIn(app, 'ada@example.com')
    ;(await app.get('/dashboard')).assertRedirect('/verify-email')
    ;(await app.get('/verify-email')).assertOk().assertInertia('Auth/VerifyEmail', (page) => page.where('email', 'ada@example.com'))

    ;(await app.post('/verify-email')).assertRedirect('/verify-email').assertFlash('status', 'A new link is on its way.')
    ;(await app.post('/verify-email')).assertFlash('status', 'A link went out less than a minute ago: check your inbox.')
    sent.assertSentTimes(VerifyEmailMail, 1)

    ;(await app.get(verificationLink(sent))).assertRedirect('/dashboard').assertFlash('status', 'Your email address is verified.')
    assert.ok((await User.find(ada.id))?.hasVerifiedEmail())
    ;(await app.get('/dashboard')).assertOk()
    ;(await app.get('/verify-email')).assertRedirect('/dashboard')
})

test('a link that was altered, has expired, or is another user’s does not verify (403)', async (app) => {
    app.freezeTime()
    const sent = mail.fake()
    const ada = await app.create(unverified, { email: 'ada@example.com' })
    await app.create(unverified, { email: 'grace@example.com' })
    await signIn(app, 'ada@example.com')
    await app.post('/verify-email')
    const link = verificationLink(sent)
    const altered = link.replace(/signature=./, (match) => (match.endsWith('a') ? 'signature=b' : 'signature=a'))
    ;(await app.get(altered)).assertForbidden()

    const grace = browser(app)
    await signIn(grace, 'grace@example.com')
    ;(await grace.get(link)).assertForbidden()

    app.travel('61 minutes')
    ;(await app.get(link)).assertForbidden()
    assert.equal((await User.find(ada.id))?.emailVerifiedAt, null)
})

test('a verified user is not asked to verify, and gets no new link', async (app) => {
    const sent = mail.fake()
    const user = await app.create(users)
    ;(await app.actingAs(user).get('/verify-email')).assertRedirect('/dashboard')
    ;(await app.actingAs(user).post('/verify-email')).assertRedirect('/dashboard')
    sent.assertNothingSent()
})
