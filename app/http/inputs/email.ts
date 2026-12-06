import { v } from 'mimarjs/validation'

/** An email address, kept in lowercase so that Ada@Example.com and ada@example.com are one account. */
export const email = () => v.string().required().email().max(255).lowercase()
