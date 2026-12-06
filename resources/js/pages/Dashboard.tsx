import type { PageProps } from 'mimarjs/client'
import type { show } from 'app/http/handlers/dashboard'
import { Status } from 'app/resources/js/components/status.tsx'
import AppLayout from 'app/resources/js/layouts/app-layout.tsx'

export default function Dashboard({ auth, flash }: PageProps<typeof show>) {
    return (
        <AppLayout title="Dashboard">
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            {flash.status !== null && (
                <div className="mt-6">
                    <Status>{flash.status}</Status>
                </div>
            )}
            <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <p>
                    You are signed in as <strong>{auth.user?.name}</strong>.
                </p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    This page is <code className="font-mono">resources/js/pages/Dashboard.tsx</code>, rendered by{' '}
                    <code className="font-mono">app/http/handlers/dashboard.ts</code>.
                </p>
            </div>
        </AppLayout>
    )
}
