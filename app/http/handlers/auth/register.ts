import { auth, verification } from 'mimar/auth'
import type { HttpRequest } from 'mimar/http'
import { inertia } from 'mimar/inertia'
import { redirectRoute } from 'mimar/routing'
import { anyone, input, v } from 'mimar/validation'
import * as dashboard from 'app/http/handlers/dashboard'
import { email } from 'app/http/inputs/email'
import { User } from 'app/models/user'
import * as emailVerification from './verification.ts'

const Register = input({
    name: v.string().required().max(255),
    email: email().unique(User, 'email'),
    password: v.password().required().confirmed(),
}).authorize(anyone)

export function create(_request: HttpRequest) {
    return inertia.render('Auth/Register')
}

/** Creates the account, signs it in, and mails the link that verifies the address. */
export async function store(request: HttpRequest) {
    const form = await request.validate(Register)
    const user = await User.create({ name: form.name, email: form.email, password: form.password })
    await auth.login(user)
    await verification.send(user, emailVerification.update)
    return redirectRoute(dashboard.show)
}
