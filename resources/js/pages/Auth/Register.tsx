import { Form } from '@inertiajs/react'
import { routes } from 'app/generated/routes'
import { Button } from 'app/resources/js/components/button.tsx'
import { TextField } from 'app/resources/js/components/text-field.tsx'
import { TextLink } from 'app/resources/js/components/text-link.tsx'
import AuthLayout from 'app/resources/js/layouts/auth-layout.tsx'

export default function Register() {
    return (
        <AuthLayout
            title="Create an account"
            description="Enter your details below to create your account."
            footer={
                <>
                    Already have an account? <TextLink href={routes.auth.login.create()}>Sign in</TextLink>
                </>
            }
        >
            <Form action={routes.auth.register.store()} resetOnSuccess={['password', 'passwordConfirmation']} className="grid gap-5">
                {({ errors, processing }) => (
                    <>
                        <TextField label="Name" name="name" autoComplete="name" required autoFocus error={errors.name} />
                        <TextField label="Email address" name="email" type="email" autoComplete="email" required error={errors.email} />
                        <TextField
                            label="Password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.password}
                        />
                        <TextField
                            label="Confirm password"
                            name="passwordConfirmation"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.passwordConfirmation}
                        />
                        <Button disabled={processing}>Create account</Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    )
}
