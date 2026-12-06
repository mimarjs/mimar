import { Form } from '@inertiajs/react'
import type { PageProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import type { create } from 'app/http/handlers/auth/login'
import { Button } from 'app/resources/js/components/button.tsx'
import { Status } from 'app/resources/js/components/status.tsx'
import { TextField } from 'app/resources/js/components/text-field.tsx'
import { TextLink } from 'app/resources/js/components/text-link.tsx'
import AuthLayout from 'app/resources/js/layouts/auth-layout.tsx'

export default function Login({ flash }: PageProps<typeof create>) {
    return (
        <AuthLayout
            title="Sign in to your account"
            description="Enter your email address and password below to sign in."
            footer={
                <>
                    No account yet? <TextLink href={routes.auth.register.create()}>Create one</TextLink>
                </>
            }
        >
            {flash.status !== null && (
                <div className="mb-5">
                    <Status>{flash.status}</Status>
                </div>
            )}
            <Form action={routes.auth.login.store()} resetOnError={['password']} className="grid gap-5">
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
                        <TextField
                            label="Password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            error={errors.password}
                            aside={
                                <TextLink href={routes.auth.password.create()} className="text-sm">
                                    Forgot your password?
                                </TextLink>
                            }
                        />
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" name="remember" className="size-4 rounded border-zinc-300" />
                            Remember me
                        </label>
                        <Button disabled={processing}>Sign in</Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    )
}
