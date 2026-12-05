import { column, Model } from 'mimar/model'

export class User extends Model('users', {
    id: column.id(),
    name: column.string(),
    email: column.string(),
    emailVerifiedAt: column.timestamp().nullable(),
    password: column.password(),
    rememberToken: column.string().nullable().hidden(),
    ...column.timestamps(),
}) {
    hasVerifiedEmail(): boolean {
        return this.emailVerifiedAt !== null
    }
}
