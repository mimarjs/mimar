import { Head, Link, usePage } from '@inertiajs/react'
import type { SharedProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import { Logo } from 'app/resources/js/components/logo.tsx'

const steps = [
    {
        title: 'Read the guides',
        text: 'They come with the framework: npx mimar docs lists them, and node_modules/mimarjs/docs holds them.',
    },
    { title: 'Add a page', text: 'A handler in app/http/handlers, a line in routes/web.ts, and a component in resources/js/pages.' },
    { title: 'Run the checks', text: 'npm run check type-checks and lints the application; npm test runs its tests.' },
]

export default function Welcome() {
    const { name, auth } = usePage<SharedProps>().props
    const button = 'rounded-md px-4 py-2 text-sm font-medium'
    const primary = 'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200'
    return (
        <div className="flex min-h-dvh flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-white">
            <Head title="Welcome" />
            <header className="mx-auto flex w-full max-w-5xl items-center gap-2 px-6 py-4">
                <Logo className="size-8" />
                <span className="font-semibold">{name}</span>
                <nav className="ms-auto flex gap-2">
                    {auth.user === null ? (
                        <>
                            <Link href={routes.auth.login.create()} className={`${button} hover:bg-zinc-200 dark:hover:bg-zinc-800`}>
                                Sign in
                            </Link>
                            <Link href={routes.auth.register.create()} className={`${button} ${primary}`}>
                                Create an account
                            </Link>
                        </>
                    ) : (
                        <Link href={routes.dashboard.show()} className={`${button} ${primary}`}>
                            Dashboard
                        </Link>
                    )}
                </nav>
            </header>
            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-6 py-12">
                <div className="max-w-2xl">
                    <h1 className="text-4xl font-semibold tracking-tight">Your application is running.</h1>
                    <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
                        Edit <code className="font-mono text-base">resources/js/pages/Welcome.tsx</code> and this page changes as you save.
                    </p>
                </div>
                <ol className="grid gap-4 sm:grid-cols-3">
                    {steps.map((step, index) => (
                        <li
                            key={step.title}
                            className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <span className="text-sm text-zinc-500">{index + 1}</span>
                            <h2 className="mt-1 font-medium">{step.title}</h2>
                            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </main>
        </div>
    )
}
