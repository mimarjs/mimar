import { defineConfig } from 'mimarjs'

// The OAuth clients social login signs users in with. Each setting is read from the variable beside it. When the
// variable is not set, the framework's default applies, so a new default in a later Mimar reaches this application
// too. This file changes nothing until you edit the function below: set a value there in code, or add what no
// variable can express.
//
// `npx mimar config:show services` prints the values in use, and `npx mimar docs socialite` is the guide.
//
// Setting                       Variable                       Default
// ----------------------------  -----------------------------  -------
// github.clientId               GITHUB_CLIENT_ID               unset: the provider is off
// github.clientSecret           GITHUB_CLIENT_SECRET           unset
// github.redirect               GITHUB_REDIRECT_URI            unset: /auth/github/callback
// google.clientId               GOOGLE_CLIENT_ID               unset: the provider is off
// google.clientSecret           GOOGLE_CLIENT_SECRET           unset
// google.redirect               GOOGLE_REDIRECT_URI            unset: /auth/google/callback
// microsoft.clientId            MICROSOFT_CLIENT_ID            unset: the provider is off
// microsoft.clientSecret        MICROSOFT_CLIENT_SECRET        unset
// microsoft.redirect            MICROSOFT_REDIRECT_URI         unset: /auth/microsoft/callback
// microsoft.tenant              MICROSOFT_TENANT               common
// facebook.clientId             FACEBOOK_CLIENT_ID             unset: the provider is off
// facebook.clientSecret         FACEBOOK_CLIENT_SECRET         unset
// facebook.redirect             FACEBOOK_REDIRECT_URI          unset: /auth/facebook/callback
// x.clientId                    X_CLIENT_ID                    unset: the provider is off
// x.clientSecret                X_CLIENT_SECRET                unset
// x.redirect                    X_REDIRECT_URI                 unset: /auth/x/callback
// linkedin-openid.clientId      LINKEDIN_OPENID_CLIENT_ID      unset: the provider is off
// linkedin-openid.clientSecret  LINKEDIN_OPENID_CLIENT_SECRET  unset
// linkedin-openid.redirect      LINKEDIN_OPENID_REDIRECT_URI   unset: /auth/linkedin-openid/callback
// gitlab.clientId               GITLAB_CLIENT_ID               unset: the provider is off
// gitlab.clientSecret           GITLAB_CLIENT_SECRET           unset
// gitlab.redirect               GITLAB_REDIRECT_URI            unset: /auth/gitlab/callback
// gitlab.host                   GITLAB_HOST                    https://gitlab.com
// bitbucket.clientId            BITBUCKET_CLIENT_ID            unset: the provider is off
// bitbucket.clientSecret        BITBUCKET_CLIENT_SECRET        unset
// bitbucket.redirect            BITBUCKET_REDIRECT_URI         unset: /auth/bitbucket/callback
// slack-openid.clientId         SLACK_OPENID_CLIENT_ID         unset: the provider is off
// slack-openid.clientSecret     SLACK_OPENID_CLIENT_SECRET     unset
// slack-openid.redirect         SLACK_OPENID_REDIRECT_URI      unset: /auth/slack-openid/callback
export default defineConfig('services', (services, env) => {
    // The client of a provider added with app.socialite().extend('discord', …):
    // services.discord = {
    //     clientId: env.string('DISCORD_CLIENT_ID') ?? null,
    //     clientSecret: env.string('DISCORD_CLIENT_SECRET') ?? null,
    //     redirect: null,
    // }
})

// The application's own settings for other services, read from the environment once at startup. Read them with
// config(services).
export const services = defineConfig((_env) => ({
    // stripe: { key: env.required('STRIPE_KEY') },
}))
