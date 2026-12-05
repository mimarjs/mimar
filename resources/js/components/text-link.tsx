import { type InertiaLinkProps, Link } from '@inertiajs/react'

/** A link in running text. */
export function TextLink({ className = '', ...props }: InertiaLinkProps) {
    return (
        <Link
            className={`text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-current dark:text-white dark:decoration-zinc-600 ${className}`}
            {...props}
        />
    )
}
