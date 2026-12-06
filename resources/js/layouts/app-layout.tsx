import { Head, Link, usePage } from '@inertiajs/react'
import type { SharedProps } from 'mimarjs/client'
import type { ReactNode } from 'react'
import { routes } from 'app/generated/routes'
import { Logo } from 'app/resources/js/components/logo.tsx'

/** The pages of a signed-in user: a bar at the top, the page below. */
export default function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const { name, auth } = usePage<SharedProps>().props
    const link =
        'rounded-md px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white'
    return (
        <div className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-white">
            <Head title={title} />
            <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                <nav className="mx-auto flex max-w-5xl items-center gap-2 px-6 py-3">
                    <Link href={routes.dashboard.show()} className="me-4 flex items-center gap-2 font-semibold">
                        <Logo className="size-7 text-zinc-900 dark:text-white" />
                        {name}
                    </Link>
                    <Link href={routes.dashboard.show()} className={link}>
                        Dashboard
                    </Link>
                    <Link href={routes.settings.profile.edit()} className={link}>
                        Settings
                    </Link>
                    <span className="ms-auto text-sm text-zinc-600 dark:text-zinc-400">{auth.user?.name}</span>
                    <Link href={routes.auth.login.destroy()} as="button" className={link}>
                        Sign out
                    </Link>
                </nav>
            </header>
            <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
        </div>
    )
}
