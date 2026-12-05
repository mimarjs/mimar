import { config } from 'mimar'
import { auth } from 'mimar/auth'
import { inertia } from 'mimar/inertia'
import { flash } from 'mimar/session'
import rootView from 'app/resources/views/app.ts'

export const HandleInertiaRequests = inertia.middleware({
    rootView,
    errorPage: 'Error',

    // Props every page gets.
    share: () => ({
        name: config().app.name,
        auth: { user: auth.user() },
        flash: { status: flash.get<string>('status') ?? null },
    }),
})
