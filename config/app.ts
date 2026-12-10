import { defineConfig } from 'mimarjs'

// The application's name, environment, key, URL, time zone and locale. Each setting is read from the variable beside
// it. When the variable is not set, the framework's default applies, so a new default in a later Mimar reaches this
// application too. This file changes nothing until you edit the function below: set a value there in code, or add
// what no variable can express.
//
// `npx mimar config:show app` prints the values in use, and `npx mimar docs configuration` is the guide.
//
// Setting       Variable           Default
// ------------  -----------------  -------
// name          APP_NAME           Mimar
// environment   APP_ENV            production
// key           APP_KEY            unset: `npx mimar key:generate` writes one
// previousKeys  APP_PREVIOUS_KEYS  none
// debug         APP_DEBUG          false (refused in production unless APP_DEBUG_FORCE=true)
// url           APP_URL            http://localhost:8000
// assetUrl      ASSET_URL          unset
// timeZone      APP_TIMEZONE       UTC
// locale        APP_LOCALE         en
export default defineConfig('app', (app, env) => {
    // A default of this application's own, which APP_TIMEZONE still overrides:
    // app.timeZone = env.string('APP_TIMEZONE', 'Europe/Paris')
})
