import { passwords } from 'mimarjs/auth'
import { back, type HttpRequest } from 'mimarjs/http'
import { inertia } from 'mimarjs/inertia'
import { redirectRoute } from 'mimarjs/routing'
import { anyone, input, v } from 'mimarjs/validation'
import { email } from 'app/http/inputs/email'
import * as login from './login.ts'

const ForgotPassword = input({ email: email() }).authorize(anyone)

const ResetPassword = input({
    token: v.string().required(),
    email: email(),
    password: v.password().required().confirmed(),
}).authorize(anyone)

/** The form that asks for a link to reset the password. */
export function create(_request: HttpRequest) {
    return inertia.render('Auth/ForgotPassword')
}

/** Mails the link. The answer is the same whether or not an account has the address. */
export async function store(request: HttpRequest) {
    const form = await request.validate(ForgotPassword)
    await passwords.sendResetLink(form.email, edit)
    return back().with('status', 'If an account has that address, a link to reset its password is on its way.')
}

/** The page the link opens: the form for the new password. */
export async function edit(request: HttpRequest<{ token: string }>) {
    const { email } = await request.query({ email: v.string().max(255) })
    return inertia.render('Auth/ResetPassword', { token: request.param('token'), email: email ?? '' })
}

/** Saves the new password, which signs the account out everywhere, and sends the user to sign in with it. */
export async function update(request: HttpRequest) {
    await passwords.reset(await request.validate(ResetPassword))
    return redirectRoute(login.create).with('status', 'Your password has been changed. Sign in with the new one.')
}
