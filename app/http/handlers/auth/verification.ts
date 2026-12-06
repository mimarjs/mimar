import { auth, verification } from 'mimarjs/auth'
import { back, type HttpRequest } from 'mimarjs/http'
import { inertia } from 'mimarjs/inertia'
import { redirectRoute } from 'mimarjs/routing'
import * as dashboard from 'app/http/handlers/dashboard'

/** Where verified() sends a user whose address is not verified yet. */
export function show(_request: HttpRequest) {
    const user = auth.userOrFail()
    if (user.hasVerifiedEmail()) return redirectRoute(dashboard.show)
    return inertia.render('Auth/VerifyEmail', { email: user.email })
}

/** Mails a new link: one a minute at most. */
export async function store(_request: HttpRequest) {
    const user = auth.userOrFail()
    if (user.hasVerifiedEmail()) return redirectRoute(dashboard.show)
    const sent = await verification.send(user, update)
    return back().with('status', sent ? 'A new link is on its way.' : 'A link went out less than a minute ago: check your inbox.')
}

/** The page the link opens: it verifies the address, then goes where the user was headed. */
export async function update(request: HttpRequest<{ id: string; hash: string }>) {
    await verification.verify(request)
    return auth.redirectIntended(dashboard.show).with('status', 'Your email address is verified.')
}
