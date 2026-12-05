import type { HttpRequest } from 'mimar/http'
import { inertia } from 'mimar/inertia'

export function show(_request: HttpRequest) {
    return inertia.render('Dashboard')
}
