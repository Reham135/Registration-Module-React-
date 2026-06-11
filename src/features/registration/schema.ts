import { z } from 'zod'

// Arabic (U+0600-U+06FF) + Latin letters, plus space, hyphen, apostrophe.
const NAME_REGEX = /^[A-Za-z؀-ۿ]+(?:[ '-][A-Za-z؀-ۿ]+)*$/

// Letters (AR/EN), digits, slash, dash, spaces - for building/flat numbers.
const BUILDING_FLAT_REGEX = /^[A-Za-z0-9؀-ۿ]+(?:[\s/-][A-Za-z0-9؀-ۿ]+)*$/

// E.164: + followed by 1-15 digits, first digit 1-9.
const E164_REGEX = /^\+[1-9]\d{1,14}$/

const MIN_AGE = 20

/** Trim and collapse repeated internal whitespace into a single space. */
function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

function nameField(label: string, required: boolean) {
  return z
    .string()
    .transform((value) => normalizeWhitespace(value))
    .superRefine((value, ctx) => {
      if (value.length === 0) {
        if (required) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${label} is required` })
        }
        return
      }

      if (value.length > 50) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${label} must be at most 50 characters` })
      }

      if (!NAME_REGEX.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${label} may only contain letters, spaces, hyphens, and apostrophes`,
        })
      }
    })
}

function isFutureDate(dateString: string): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const date = new Date(dateString)
  return date.getTime() > today.getTime()
}

function calculateAge(dateString: string): number {
  const today = new Date()
  const birthDate = new Date(dateString)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1
  }
  return age
}

const birthDateSchema = z
  .string()
  .min(1, 'Birth date is required')
  .refine((value) => !Number.isNaN(new Date(value).getTime()), 'Birth date is invalid')
  .refine((value) => !isFutureDate(value), 'Birth date cannot be in the future')
  .refine((value) => calculateAge(value) >= MIN_AGE, `You must be at least ${MIN_AGE} years old`)

const mobileNumberSchema = z
  .string()
  .min(1, 'Mobile number is required')
  .regex(E164_REGEX, 'Mobile number must be in international format, e.g. +201006158123')

const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .max(254, 'Email must be at most 254 characters')
  .email('Email must be a valid email address')

export const addressSchema = z.object({
  governorateId: z
    .number({ error: 'Governorate is required' })
    .int()
    .positive('Governorate is required'),
  cityId: z
    .number({ error: 'City is required' })
    .int()
    .positive('City is required'),
  street: z
    .string()
    .trim()
    .min(1, 'Street is required')
    .max(200, 'Street must be at most 200 characters'),
  buildingNumber: z
    .string()
    .min(1, 'Building number is required')
    .max(20, 'Building number must be at most 20 characters')
    .regex(BUILDING_FLAT_REGEX, 'Building number may only contain letters, digits, spaces, slashes, and dashes'),
  flatNumber: z
    .string()
    .min(1, 'Flat number is required')
    .max(20, 'Flat number must be at most 20 characters')
    .regex(BUILDING_FLAT_REGEX, 'Flat number may only contain letters, digits, spaces, slashes, and dashes'),
  isPrimary: z.boolean(),
})

export type AddressFormValues = z.infer<typeof addressSchema>

export const registrationSchema = z
  .object({
    firstName: nameField('First name', true),
    middleName: nameField('Middle name', false),
    lastName: nameField('Last name', true),
    birthDate: birthDateSchema,
    mobileNumber: mobileNumberSchema,
    email: emailSchema,
    addresses: z
      .array(addressSchema)
      .min(1, 'At least one address is required')
      .max(5, 'At most 5 addresses are allowed'),
  })
  .superRefine((data, ctx) => {
    const primaryCount = data.addresses.filter((address) => address.isPrimary).length

    if (data.addresses.length === 1) {
      // Single address must be primary; if not, flag it (UI auto-sets this).
      if (!data.addresses[0].isPrimary) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'The only address must be marked as primary',
          path: ['addresses', 0, 'isPrimary'],
        })
      }
      return
    }

    if (primaryCount !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Exactly one address must be marked as primary',
        path: ['addresses'],
      })
    }
  })

export type RegistrationFormValues = z.infer<typeof registrationSchema>

export const defaultAddress: AddressFormValues = {
  governorateId: 0,
  cityId: 0,
  street: '',
  buildingNumber: '',
  flatNumber: '',
  isPrimary: true,
}

export const defaultRegistrationValues: RegistrationFormValues = {
  firstName: '',
  middleName: '',
  lastName: '',
  birthDate: '',
  mobileNumber: '',
  email: '',
  addresses: [defaultAddress],
}
