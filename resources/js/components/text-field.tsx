import { type InputHTMLAttributes, type ReactNode, useId } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string
    name: string
    /** The field's validation message. */
    error?: string | undefined
    /** Shown beside the label, such as a "Forgot your password?" link. */
    aside?: ReactNode
}

/** A labelled input with its validation message. */
export function TextField({ label, error, aside, className = '', ...input }: TextFieldProps) {
    const id = useId()
    return (
        <div className={`grid gap-1.5 ${className}`}>
            <div className="flex items-center justify-between">
                <label htmlFor={id} className="text-sm font-medium">
                    {label}
                </label>
                {aside}
            </div>
            <input
                id={id}
                aria-invalid={error !== undefined}
                aria-describedby={error === undefined ? undefined : `${id}-error`}
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-xs outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 aria-invalid:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-zinc-800"
                {...input}
            />
            {error !== undefined && (
                <p id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    )
}
