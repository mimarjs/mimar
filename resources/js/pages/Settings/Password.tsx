import { Form } from '@inertiajs/react'
import type { PageProps } from 'mimarjs/client'
import { routes } from 'app/generated/routes'
import type { edit } from 'app/http/handlers/settings/password'
import { Button } from 'app/resources/js/components/button.tsx'
import { Section } from 'app/resources/js/components/section.tsx'
import { Status } from 'app/resources/js/components/status.tsx'
import { TextField } from 'app/resources/js/components/text-field.tsx'
import SettingsLayout from 'app/resources/js/layouts/settings-layout.tsx'

export default function Password({ flash }: PageProps<typeof edit>) {
    return (
        <SettingsLayout title="Password">
            <Section title="Password" description="A long password you use nowhere else keeps the account safe.">
                <Form
                    action={routes.settings.password.update()}
                    options={{ preserveScroll: true }}
                    resetOnSuccess
                    resetOnError
                    className="grid gap-5"
                >
                    {({ errors, processing }) => (
                        <>
                            <TextField
                                label="Current password"
                                name="currentPassword"
                                type="password"
                                autoComplete="current-password"
                                required
                                error={errors.currentPassword}
                            />
                            <TextField
                                label="New password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                required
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
                            {flash.status !== null && <Status>{flash.status}</Status>}
                            <div>
                                <Button disabled={processing}>Save</Button>
                            </div>
                        </>
                    )}
                </Form>
            </Section>
        </SettingsLayout>
    )
}
