// The server's entry point, for INERTIA_SSR=true: Inertia's createServer() around React's renderer. The mimar() Vite
// plugin makes createServer() hand back the render function instead of starting a server of its own.
import { createInertiaApp } from '@inertiajs/react'
import createServer from '@inertiajs/react/server'
import { renderToString } from 'react-dom/server'
import { page, title } from 'app/resources/js/pages.ts'

export default createServer((initial) =>
    createInertiaApp({
        page: initial,
        title,
        render: renderToString,
        resolve: page,
        setup: ({ App, props }) => <App {...props} />,
    }),
)
