import { defineConfig } from 'mimarjs'

// Where log records go, from which level, and which values they hide. Each setting is read from the variable beside
// it. When the variable is not set, the framework's default applies, so a new default in a later Mimar reaches this
// application too. This file changes nothing until you edit the function below: set a value there in code, or add
// what no variable can express.
//
// `npx mimar config:show log` prints the values in use, and `npx mimar docs logging` is the guide.
//
// Setting        Variable             Default
// -------------  -------------------  -------
// channels       LOG_CHANNEL          stderr
// level          LOG_LEVEL            debug when APP_ENV is local, else info
// channelLevels  LOG_<CHANNEL>_LEVEL  none: each channel logs from LOG_LEVEL
// format         LOG_FORMAT           text when APP_ENV is local, else json
// dailyDays      LOG_DAILY_DAYS       14
// slowQuery      LOG_SLOW_QUERY       1 second
// redact         LOG_REDACT           password, passwordConfirmation, token, secret, authorization, cookie, and the
//                                     keys in LOG_REDACT
export default defineConfig('log', (log, env) => {
    // Hide another key's value in every log record:
    // log.redact.push('cardNumber')
})
