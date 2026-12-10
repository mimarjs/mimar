import { test } from 'app/tests/setup'

test('the health route answers, for load balancers and uptime checks', async (app) => {
    ;(await app.get('/up')).assertOk()
})
