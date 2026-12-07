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

/** At least 8 characters with a letter and a number. Long passphrases are welcome. */
export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(128, 'Use 128 characters or fewer')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number')

/** Nigerian mobile numbers: 0803 123 4567, 803 123 4567 or +234 803 123 4567. Spaces are fine. */
export const nigerianPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .pipe(
    z
      .string()
      .regex(/^(?:\+234|0)?[789][01]\d{8}$/, 'Enter a Nigerian mobile number, like 803 123 4567'),
  )

export const registerSchema = z
  .object({
    accountType: z.enum(['individual', 'company']),
    name: z.string().trim().min(2, 'Enter your full name').max(80, 'Use 80 characters or fewer'),
    companyName: z.string().trim().max(120, 'Use 120 characters or fewer'),
    email: z.email('Enter an email address, like you@company.com'),
    phone: nigerianPhoneSchema,
    password: passwordSchema,
    acceptTerms: z.boolean().refine((value) => value, 'Agree to the terms to create an account'),
  })
  .refine((data) => data.accountType === 'individual' || data.companyName.length >= 2, {
    path: ['companyName'],
    message: "Enter your company's name",
  })
export type RegisterInput = z.input<typeof registerSchema>

export const forgotPasswordSchema = z.object({
  email: z.email('Enter the email address you signed up with'),
})
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
})
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80).optional(),
  phone: nigerianPhoneSchema.optional(),
  notifications: z.object({ bookingUpdates: z.boolean(), productUpdates: z.boolean() }).optional(),
})
export type UpdateProfileInput = z.input<typeof updateProfileSchema>
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords do not match',
  })
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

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

export const createBookingSchema = z.object({
  requestKey: z.string().min(1).max(100),
  locationId: z.string().min(1),
  packageCode: z.enum(['full', 'half', 'quarter', 'single']),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  designAssistance: z.boolean().optional(),
  creative: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('design'), brief: z.string().trim().min(20).max(3000) }),
    z.object({
      kind: z.literal('upload'),
      fileName: z.string().min(1).max(255),
      mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']),
      sizeBytes: z
        .number()
        .int()
        .positive()
        .max(50 * 1024 * 1024),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      durationSeconds: z.number().positive().max(15.1),
      mediaKey: z.string().min(1).max(200),
    }),
  ]),
})

const mockupPointSchema = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)])
export const locationMockupSchema = z
  .object({
    imageUrl: z
      .string()
      .max(2000)
      .nullable()
      .refine(
        (value) =>
          value === null ||
          (value.startsWith('/') && !value.startsWith('//')) ||
          /^https:\/\//.test(value),
        'Use a local image or secure image URL.',
      ),
    mediaKey: z.string().max(200).nullable(),
    imageWidth: z.number().int().min(1).max(16000),
    imageHeight: z.number().int().min(1).max(16000),
    screenCorners: z.tuple([
      mockupPointSchema,
      mockupPointSchema,
      mockupPointSchema,
      mockupPointSchema,
    ]),
    screenAspectRatio: z.number().min(0.1).max(20),
    illustrative: z.boolean(),
  })
  .refine((value) => !!value.imageUrl || !!value.mediaKey, 'Upload a scene image first.')
