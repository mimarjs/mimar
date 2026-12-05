/** The application's mark. */
export function Logo({ className = '' }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
            <rect width="32" height="32" rx="7" fill="currentColor" />
            <path d="M8 23V9h3l5 7 5-7h3v14h-3v-9l-5 7-5-7v9z" className="fill-white dark:fill-zinc-900" />
        </svg>
    )
}
