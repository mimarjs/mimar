import { auth } from 'mimarjs/auth'
import { type HttpRequest, rateLimit } from 'mimarjs/http'
import { inertia } from 'mimarjs/inertia'
import { redirectRoute } from 'mimarjs/routing'
import { anyone, input, v, ValidationError } from 'mimarjs/validation'
import * as dashboard from 'app/http/handlers/dashboard'
import { email } from 'app/http/inputs/email'
import * as welcome from 'app/http/handlers/welcome'

const Login = input({
    email: email(),
    // Any length: signing in checks a password, it does not judge it.
    password: v.password().required().min(1),
    remember: v.boolean(),
}).authorize(anyone)

export function create(_request: HttpRequest) {
    return inertia.render('Auth/Login')
}

/**
 * Signs in with an address and a password, then goes to the page the guest was sent here from, or the dashboard. Five
 * wrong tries a minute for one address from one IP, then a wait; signing in clears the count.
 */
export async function store(request: HttpRequest) {
    const form = await request.validate(Login)
    const key = `login:${form.email}|${request.ip}`
    const attempt = await rateLimit.hit(key, { perMinute: 5 })
    if (!attempt.allowed) {
        throw ValidationError.withMessages({ email: `Too many attempts. Try again in ${attempt.retryAfter} seconds.` })
    }
    await auth.attempt({ email: form.email, password: form.password }, { remember: form.remember === true })
    await rateLimit.clear(key)
    return auth.redirectIntended(dashboard.show)
}

export async function destroy(_request: HttpRequest) {
    await auth.logout()
    return redirectRoute(welcome.show)
}
