import { authenticate, verified } from 'mimar/auth'
import type { Router } from 'mimar/routing'
import * as dashboard from 'app/http/handlers/dashboard'
import * as welcome from 'app/http/handlers/welcome'

export default (route: Router) => {
    route.get('/', welcome.show)

    route.group({ middleware: [authenticate(), verified()] }, (route) => {
        route.get('/dashboard', dashboard.show)
    })
}
