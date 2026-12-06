import { config } from 'mimarjs'
import { auth } from 'mimarjs/auth'
import { inertia } from 'mimarjs/inertia'
import { flash } from 'mimarjs/session'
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
