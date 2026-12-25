import { z } from 'zod/mini'
import { practiceModeSchema, sessionLimitSchema } from './practice-session'

// The router validates search parameters before loading the page. Invalid fields fall back independently.
const optionalString = z.catch(z.optional(z.string()), undefined)

export const authSearchSchema = z.object({ redirect: optionalString })
export const checkEmailSearchSchema = z.object({ email: optionalString, redirect: optionalString })
export const forgotPasswordSearchSchema = z.object({ email: optionalString })
export const resetPasswordSearchSchema = z.object({ token: optionalString, error: optionalString })
export const emailChangedSearchSchema = z.object({ error: optionalString })
export const emailVerifiedSearchSchema = z.object({ error: optionalString, redirect: optionalString })

export const dashboardSearchSchema = z.object({
  tab: z.catch(z.optional(z.enum(['dashboard', 'collections'])), undefined),
  q: optionalString,
})

export type DashboardSearch = z.infer<typeof dashboardSearchSchema>

export const practiceSearchSchema = z.object({
  mode: practiceModeSchema,
  limit: sessionLimitSchema,
})
