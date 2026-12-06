import { Form, Link } from '@inertiajs/react'
import type { PageProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import type { edit } from 'app/http/handlers/settings/profile'
import { Button } from 'app/resources/js/components/button.tsx'
import { Section } from 'app/resources/js/components/section.tsx'
import { Status } from 'app/resources/js/components/status.tsx'
import { TextField } from 'app/resources/js/components/text-field.tsx'
import SettingsLayout from 'app/resources/js/layouts/settings-layout.tsx'

export default function Profile({ auth, flash }: PageProps<typeof edit>) {
    const user = auth.user!
    return (
        <SettingsLayout title="Profile">
            <Section title="Profile" description="Your name, and the email address you sign in with.">
                <Form action={routes.settings.profile.update()} options={{ preserveScroll: true }} className="grid gap-5">
                    {({ errors, processing }) => (
                        <>
                            <TextField label="Name" name="name" autoComplete="name" defaultValue={user.name} required error={errors.name} />
                            <TextField
                                label="Email address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                defaultValue={user.email}
                                required
                                error={errors.email}
                            />
                            {user.emailVerifiedAt === null && (
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    Your email address is not verified yet.{' '}
                                    <Link href={routes.auth.verification.store()} as="button" className="underline underline-offset-4">
                                        Send the link again
                                    </Link>
                                </p>
                            )}
                            {flash.status !== null && <Status>{flash.status}</Status>}
                            <div>
                                <Button disabled={processing}>Save</Button>
                            </div>
                        </>
                    )}
                </Form>
            </Section>

            <Section title="Delete your account" description="Everything in it is deleted, and it cannot be undone.">
                <Form
                    action={routes.settings.profile.destroy()}
                    options={{ preserveScroll: true }}
                    resetOnError
                    onBefore={() => window.confirm('Delete your account? This cannot be undone.')}
                    className="grid gap-5"
                >
                    {({ errors, processing }) => (
                        <>
                            <TextField
                                label="Password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                error={errors.password}
                            />
                            <div>
                                <Button variant="danger" disabled={processing}>
                                    Delete the account
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </Section>
        </SettingsLayout>
    )
}
