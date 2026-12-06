import { defineConfig } from 'mimarjs'

// Settings for third-party services, read from the environment once at startup. Read them with config(services).
export const services = defineConfig((_env) => ({
    // stripe: { key: env.required('STRIPE_KEY') },
}))
