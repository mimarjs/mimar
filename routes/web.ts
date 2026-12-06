import { authenticate, guest, verified } from 'mimarjs/auth'
import { throttle } from 'mimarjs/http'
import type { Router } from 'mimarjs/routing'
import * as login from 'app/http/handlers/auth/login'
import * as password from 'app/http/handlers/auth/password'
import * as register from 'app/http/handlers/auth/register'
import * as verification from 'app/http/handlers/auth/verification'
import * as dashboard from 'app/http/handlers/dashboard'
import * as passwordSettings from 'app/http/handlers/settings/password'
import * as profile from 'app/http/handlers/settings/profile'
import * as welcome from 'app/http/handlers/welcome'

export default (route: Router) => {
    route.get('/', welcome.show)

    // Signing up and in: for guests. A signed-in user is sent to the dashboard.
    route.group({ middleware: [guest()] }, (route) => {
        route.get('/register', register.create)
        route.post('/register', register.store)
        route.get('/login', login.create)
        route.post('/login', login.store)
        route.get('/forgot-password', password.create)
        route.post('/forgot-password', password.store).middleware(throttle({ perMinute: 6 }))
        route.get('/reset-password/{token}', password.edit)
        route.put('/reset-password', password.update)
    })

    route.group({ middleware: [authenticate()] }, (route) => {
        route.delete('/logout', login.destroy)
        route.get('/verify-email', verification.show)
        route.post('/verify-email', verification.store).middleware(throttle({ perMinute: 6 }))
        route.get('/verify-email/{id}/{hash}', verification.update).middleware(throttle({ perMinute: 6 }))

        // An unverified user can still correct a mistyped address.
        route.get('/settings/profile', profile.edit)
        route.patch('/settings/profile', profile.update)
        route.delete('/settings/profile', profile.destroy)
        route.get('/settings/password', passwordSettings.edit)
        route.put('/settings/password', passwordSettings.update).middleware(throttle({ perMinute: 6 }))

        // The rest of the application: for users whose address is verified.
        route.group({ middleware: [verified()] }, (route) => {
            route.get('/dashboard', dashboard.show)
        })
    })
}
