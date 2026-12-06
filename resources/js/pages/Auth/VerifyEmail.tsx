import { Form, Link } from '@inertiajs/react'
import type { PageProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import type { show } from 'app/http/handlers/auth/verification'
import { Button } from 'app/resources/js/components/button.tsx'
import { Status } from 'app/resources/js/components/status.tsx'
import AuthLayout from 'app/resources/js/layouts/auth-layout.tsx'

export default function VerifyEmail({ email, flash }: PageProps<typeof show>) {
    return (
        <AuthLayout title="Verify your email address" description="Open the link we sent you to verify your address.">
            <div className="grid gap-5 text-center">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    We sent it to <strong className="text-zinc-900 dark:text-white">{email}</strong>. No mail? We can send another.
                </p>
                {flash.status !== null && <Status>{flash.status}</Status>}
                <Form action={routes.auth.verification.store()}>
                    {({ processing }) => (
                        <Button disabled={processing} className="w-full">
                            Send the link again
                        </Button>
                    )}
                </Form>
                <Link href={routes.auth.login.destroy()} as="button" className="text-sm underline underline-offset-4">
                    Sign out
                </Link>
            </div>
        </AuthLayout>
    )
}
