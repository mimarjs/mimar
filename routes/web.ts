import type { Router } from 'mimarjs/routing'
import * as welcome from 'app/http/handlers/welcome'

export default (route: Router) => {
    route.get('/', welcome.show)
}
