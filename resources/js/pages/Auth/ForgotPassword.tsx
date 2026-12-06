import { Form } from '@inertiajs/react'
import type { PageProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import type { create } from 'app/http/handlers/auth/password'
import { Button } from 'app/resources/js/components/button.tsx'
import { Status } from 'app/resources/js/components/status.tsx'
import { TextField } from 'app/resources/js/components/text-field.tsx'
import { TextLink } from 'app/resources/js/components/text-link.tsx'
import AuthLayout from 'app/resources/js/layouts/auth-layout.tsx'

export default function ForgotPassword({ flash }: PageProps<typeof create>) {
    return (
        <AuthLayout
            title="Forgot your password?"
            description="Enter your email address and we will send you a link to choose a new one."
            footer={
                <>
                    Remembered it? <TextLink href={routes.auth.login.create()}>Sign in</TextLink>
                </>
            }
        >
            {flash.status !== null && (
                <div className="mb-5">
                    <Status>{flash.status}</Status>
                </div>
            )}
            <Form action={routes.auth.password.store()} className="grid gap-5">
                {({ errors, processing }) => (
                    <>
                        <TextField
                            label="Email address"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            autoFocus
                            error={errors.email}
                        />
                        <Button disabled={processing}>Email me a link</Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    )
}
