import type { ReactNode } from 'react'

/** A part of a settings page: a heading, what it is for, and its form. */
export function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    return (
        <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
            <div className="mt-6">{children}</div>
        </section>
    )
}
