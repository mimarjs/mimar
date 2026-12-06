import { Head, Link, usePage } from '@inertiajs/react'
import type { SharedProps } from 'mimarjs/client'
import type { ReactNode } from 'react'
import { routes } from 'app/generated/routes'
import { Logo } from 'app/resources/js/components/logo.tsx'

interface AuthLayoutProps {
    title: string
    description: string
    /** Below the card, such as a link to the other form. */
    footer?: ReactNode
    children: ReactNode
}

/** The pages for signing up and in: a card in the middle of the page. */
export default function AuthLayout({ title, description, footer, children }: AuthLayoutProps) {
    const { name } = usePage<SharedProps>().props
    return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-zinc-50 p-6 text-zinc-900 dark:bg-zinc-950 dark:text-white">
            <Head title={title} />
            <Link href={routes.welcome.show()} className="flex items-center gap-2 font-semibold">
                <Logo className="size-8 text-zinc-900 dark:text-white" />
                {name}
            </Link>
            <main className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-6 text-center">
                    <h1 className="text-xl font-semibold">{title}</h1>
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
                </div>
                {children}
            </main>
            {footer !== undefined && <p className="text-sm text-zinc-600 dark:text-zinc-400">{footer}</p>}
        </div>
    )
}
