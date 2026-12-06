import type { HttpRequest } from 'mimarjs/http'
import { inertia } from 'mimarjs/inertia'

export function show(_request: HttpRequest) {
    return inertia.render('Dashboard')
}
