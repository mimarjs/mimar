import { Head, Link } from '@inertiajs/react'
import { routes } from 'app/generated/routes'

const titles: Record<number, string> = {
    403: 'Forbidden',
    404: 'Not found',
    419: 'Page expired',
    429: 'Too many requests',
    500: 'Server error',
    503: 'Service unavailable',
}

/** What an error renders outside debug mode: the middleware's errorPage. */
export default function ErrorPage({ status, message }: { status: number; message: string }) {
    const title = titles[status] ?? 'Error'
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-zinc-50 p-6 text-center text-zinc-900 dark:bg-zinc-950 dark:text-white">
            <Head title={title} />
            <p className="text-sm font-medium text-zinc-500">{status}</p>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="text-zinc-600 dark:text-zinc-400">{message}</p>
            <Link href={routes.welcome.show()} className="text-sm underline underline-offset-4">
                Go home
            </Link>
        </main>
    )
}
