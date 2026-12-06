import { defineProvider } from 'mimarjs'

export const AppServiceProvider = defineProvider({
    name: 'app',

    // Bind services here: API clients, SDKs, anything a test will want to replace.
    register(_app) {
        // app.singleton(Stripe, () => new Stripe(config(services).stripe.key))
    },

    // Runs once every provider has registered: use services, and check what must be true at startup.
    boot(_app) {
        //
    },
})
