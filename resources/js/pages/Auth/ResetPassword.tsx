import { Form } from '@inertiajs/react'
import type { PageProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import type { edit } from 'app/http/handlers/auth/password'
import { Button } from 'app/resources/js/components/button.tsx'
import { TextField } from 'app/resources/js/components/text-field.tsx'
import AuthLayout from 'app/resources/js/layouts/auth-layout.tsx'

export default function ResetPassword({ token, email }: PageProps<typeof edit>) {
    return (
        <AuthLayout title="Choose a new password" description="Enter a new password for your account.">
            <Form action={routes.auth.password.update()} resetOnSuccess={['password', 'passwordConfirmation']} className="grid gap-5">
                {({ errors, processing }) => (
                    <>
                        <input type="hidden" name="token" value={token} />
                        <TextField
                            label="Email address"
                            name="email"
                            type="email"
                            autoComplete="email"
                            defaultValue={email}
                            required
                            readOnly={email !== ''}
                            error={errors.email}
                        />
                        <TextField
                            label="New password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            autoFocus
                            error={errors.password}
                        />
                        <TextField
                            label="Confirm new password"
                            name="passwordConfirmation"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.passwordConfirmation}
                        />
                        <Button disabled={processing}>Save the new password</Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    )
}
