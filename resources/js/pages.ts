// The page components, by the name a handler renders: inertia.render('Auth/Login') is pages/Auth/Login.tsx.
import type { ResolvedComponent } from '@inertiajs/react'

const pages = import.meta.glob<{ default: ResolvedComponent }>('./pages/**/*.tsx', { eager: true })

export function page(name: string): { default: ResolvedComponent } {
    const found = pages[`./pages/${name}.tsx`]
    if (found === undefined) throw new Error(`There is no page ${name}: add resources/js/pages/${name}.tsx.`)
    return found
}

const appName = import.meta.env.VITE_APP_NAME || 'Mimar'

/** The document's title: the page's own, then the application's name. */
export function title(pageTitle: string): string {
    return pageTitle ? `${pageTitle} · ${appName}` : appName
}
