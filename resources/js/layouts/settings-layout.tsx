import { Link, usePage } from '@inertiajs/react'
import type { ReactNode } from 'react'
import { routes } from 'app/generated/routes'
import AppLayout from 'app/resources/js/layouts/app-layout.tsx'

const sections = [
    { title: 'Profile', route: routes.settings.profile.edit },
    { title: 'Password', route: routes.settings.password.edit },
]

/** The settings pages: their sections beside the page. */
export default function SettingsLayout({ title, children }: { title: string; children: ReactNode }) {
    const { url } = usePage()
    return (
        <AppLayout title={title}>
            <h1 className="text-2xl font-semibold">Settings</h1>
            <div className="mt-6 flex flex-col gap-8 md:flex-row">
                <nav className="flex gap-1 md:w-48 md:flex-col">
                    {sections.map(({ title, route }) => (
                        <Link
                            key={title}
                            href={route()}
                            className={`rounded-md px-3 py-2 text-sm font-medium ${
                                url.startsWith(route.url())
                                    ? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white'
                                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                            }`}
                        >
                            {title}
                        </Link>
                    ))}
                </nav>
                <div className="grid max-w-xl flex-1 gap-10">{children}</div>
            </div>
        </AppLayout>
    )
}
