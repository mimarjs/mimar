import { notifications } from 'mimarjs/notification'
import { defineMigration } from 'mimarjs/schema'

// The rows of the database notification channel, read with notifications.for(user).
export default defineMigration(async () => {
    await notifications.createTable()
})
