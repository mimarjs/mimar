import { defineConfig } from 'mimarjs'

// How long "remember me", password reset links and email verification links last. Each setting is read from the
// variable beside it. When the variable is not set, the framework's default applies, so a new default in a later
// Mimar reaches this application too. This file changes nothing until you edit the function below: set a value there
// in code, or add what no variable can express.
//
// `npx mimar config:show auth` prints the values in use, and `npx mimar docs authentication` is the guide.
//
// Setting           Variable                Default
// ----------------  ----------------------  -------
// rememberLifetime  AUTH_REMEMBER_LIFETIME  400 days
// resetExpires      AUTH_RESET_EXPIRES      1 hour
// verifyExpires     AUTH_VERIFY_EXPIRES     1 hour
export default defineConfig('auth', (auth, env) => {
    // Remember users for 30 days unless AUTH_REMEMBER_LIFETIME says otherwise:
    // auth.rememberLifetime = env.duration('AUTH_REMEMBER_LIFETIME', '30 days')
})
