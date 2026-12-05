// The browser's entry point: Inertia's client, with the pages in resources/js/pages.
import { createInertiaApp } from '@inertiajs/react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { page, title } from 'app/resources/js/pages.ts'

void createInertiaApp({
    title,
    resolve: page,
    setup({ el, App, props }) {
        // A page rendered on the server is hydrated: React takes over its markup instead of rendering it again.
        if (el.hasAttribute('data-server-rendered')) hydrateRoot(el, <App {...props} />)
        else createRoot(el).render(<App {...props} />)
    },
    progress: { color: '#71717a' },
})
