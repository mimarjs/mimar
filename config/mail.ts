import { defineConfig } from 'mimarjs'

// The mailers messages go through, and who sends them. Each setting is read from the variable beside it. When the
// variable is not set, the framework's default applies, so a new default in a later Mimar reaches this application
// too. This file changes nothing until you edit the function below: set a value there in code, or add what no
// variable can express.
//
// `npx mimar config:show mail` prints the values in use, and `npx mimar docs mail` is the guide.
//
// Setting                       Variable               Default
// ----------------------------  ---------------------  -------
// mailer                        MAIL_MAILER            log (array in tests)
// mailers.smtp.transport        —                      smtp
// mailers.smtp.url              MAIL_URL               unset
// mailers.smtp.scheme           MAIL_SCHEME            unset
// mailers.smtp.host             MAIL_HOST              127.0.0.1
// mailers.smtp.port             MAIL_PORT              2525
// mailers.smtp.username         MAIL_USERNAME          unset
// mailers.smtp.password         MAIL_PASSWORD          unset
// mailers.smtp.localDomain      MAIL_EHLO_DOMAIN       unset
// mailers.smtp.timeout          MAIL_TIMEOUT           30 seconds
// mailers.resend.transport      —                      resend
// mailers.resend.key            RESEND_API_KEY         unset
// mailers.ses.transport         —                      ses
// mailers.ses.key               AWS_ACCESS_KEY_ID      unset
// mailers.ses.secret            AWS_SECRET_ACCESS_KEY  unset
// mailers.ses.token             AWS_SESSION_TOKEN      unset
// mailers.ses.region            AWS_DEFAULT_REGION     us-east-1
// mailers.ses.configurationSet  SES_CONFIGURATION_SET  unset
// mailers.failover.transport    —                      failover
// mailers.failover.mailers      MAIL_FAILOVER          smtp, log
// mailers.log.transport         —                      log
// mailers.array.transport       —                      array
// from.address                  MAIL_FROM_ADDRESS      hello@example.com
// from.name                     MAIL_FROM_NAME         APP_NAME
// alwaysTo                      MAIL_ALWAYS_TO         unset
// queue.connection              MAIL_QUEUE_CONNECTION  unset: the default queue connection
// queue.name                    MAIL_QUEUE             unset: the connection's queue
export default defineConfig('mail', (mail, env) => {
    // A second mailer, used with mail.mailer('marketing'):
    // mail.mailers.marketing = {
    //     transport: 'smtp',
    //     host: env.string('MARKETING_MAIL_HOST', '127.0.0.1'),
    //     port: env.number('MARKETING_MAIL_PORT', 587),
    // }
})
