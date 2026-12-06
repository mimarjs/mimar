import { auth } from 'mimarjs/auth'
import { hash } from 'mimarjs/hash'
import { back, type HttpRequest } from 'mimarjs/http'
import { inertia } from 'mimarjs/inertia'
import { authenticated, input, v, ValidationError } from 'mimarjs/validation'

const UpdatePassword = input({
    currentPassword: v.password().required().min(1),
    password: v.password().required().confirmed(),
}).authorize(authenticated)

export function edit(_request: HttpRequest) {
    return inertia.render('Settings/Password')
}

/** Changes the password, once the current one is given. Every other device is signed out; this one stays signed in. */
export async function update(request: HttpRequest) {
    const form = await request.validate(UpdatePassword)
    const user = auth.userOrFail()
    if (!(await hash.check(form.currentPassword, user.password))) {
        throw ValidationError.withMessages({ currentPassword: 'The password is incorrect.' })
    }
    await auth.updatePassword(user, form.password)
    return back().with('status', 'Your password has been changed.')
}
