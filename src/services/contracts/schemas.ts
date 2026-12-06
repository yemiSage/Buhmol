import { z } from 'zod'

/**
 * Input schemas shared by forms (client-side validation) and the mock backend (server-side
 * validation). The real backend must enforce the same rules; the browser check is only for speed.
 * Messages are written for the person filling in the form.
 */

export const signInSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})
export type SignInInput = z.infer<typeof signInSchema>

export const locationInputSchema = z.object({
  name: z.string().trim().min(3, 'Name must be at least 3 characters').max(80),
  area: z.string().trim().min(2, 'Enter the area, for example Lekki Phase 1').max(60),
  address: z.string().trim().min(8, 'Enter the full street address').max(200),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  screenSize: z.string().trim().min(2, 'Enter the screen size, for example 12m × 4m'),
  resolution: z
    .string()
    .trim()
    .regex(/^\d{3,5}\s*[×x]\s*\d{3,5}$/, 'Use width × height in pixels, for example 1920 × 640'),
  orientation: z.enum(['landscape', 'portrait']),
  operatingHours: z.string().trim().min(2, 'Enter the operating hours'),
  estimatedDailyAudience: z.number().int().positive().nullable(),
  status: z.enum(['active', 'coming_soon', 'inactive']),
  slotCapacity: z.number().int().min(1).max(16),
})
export type LocationInput = z.infer<typeof locationInputSchema>

export const cancelBookingSchema = z.object({
  reason: z.string().trim().min(5, 'Tell us why, in a few words').max(500),
})
