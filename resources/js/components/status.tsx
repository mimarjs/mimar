import type { ReactNode } from 'react'

/** A message about what just happened, such as "A new link is on its way." */
export function Status({ children }: { children: ReactNode }) {
    return (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800 dark:bg-green-950 dark:text-green-300">
            {children}
        </p>
    )
}
