import { defineConfig } from 'mimarjs'

// The queue connections jobs go to, how long they may run, and where failed jobs and batches are recorded. Each
// setting is read from the variable beside it. When the variable is not set, the framework's default applies, so a
// new default in a later Mimar reaches this application too. This file changes nothing until you edit the function
// below: set a value there in code, or add what no variable can express.
//
// `npx mimar config:show queue` prints the values in use, and `npx mimar docs queues` is the guide.
//
// Setting                          Variable                Default
// -------------------------------  ----------------------  -------
// default                          QUEUE_CONNECTION        database once DATABASE_URL, DB_CONNECTION or DB_DATABASE
//                                                          is set (outside tests), else sync
// connections.sync.driver          —                       sync
// connections.sync.queue           —                       default
// connections.database.driver      —                       database
// connections.database.queue       —                       default
// connections.database.connection  DB_QUEUE_CONNECTION     unset: the default database connection
// connections.database.table       DB_QUEUE_TABLE          jobs
// connections.redis.driver         —                       redis
// connections.redis.queue          REDIS_QUEUE             default
// connections.redis.connection     REDIS_QUEUE_CONNECTION  default
// connections.redis.prefix         —                       APP_NAME in kebab case, then -queues:
// connections.redis.blockFor       REDIS_QUEUE_BLOCK_FOR   unset: the worker polls
// connections.sqs.driver           —                       sqs
// connections.sqs.queue            SQS_QUEUE               default
// connections.sqs.prefix           SQS_PREFIX              unset
// connections.sqs.suffix           SQS_SUFFIX              unset
// connections.sqs.wait             SQS_WAIT                20 seconds
// connections.sqs.region           AWS_DEFAULT_REGION      us-east-1
// connections.sqs.key              AWS_ACCESS_KEY_ID       unset
// connections.sqs.secret           AWS_SECRET_ACCESS_KEY   unset
// connections.sqs.token            AWS_SESSION_TOKEN       unset
// connections.null.driver          —                       null
// connections.null.queue           —                       default
// retryAfter                       QUEUE_RETRY_AFTER       90 seconds
// timeoutGrace                     QUEUE_TIMEOUT_GRACE     10 seconds
// failed.connection                DB_QUEUE_CONNECTION     unset: the default database connection
// failed.table                     QUEUE_FAILED_TABLE      failed_jobs
// batches.connection               DB_QUEUE_CONNECTION     unset: the default database connection
// batches.table                    —                       job_batches
export default defineConfig('queue', (queue, env) => {
    // For jobs that run up to ten minutes: wait longer before a job is taken to be lost, unless QUEUE_RETRY_AFTER is
    // set:
    // queue.retryAfter = env.duration('QUEUE_RETRY_AFTER', '11 minutes')
})
