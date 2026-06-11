import type { UseFormSetError } from 'react-hook-form'
import { ApiError, ValidationApiError } from '../../api/client'
import type { RegistrationFormValues } from './schema'

/**
 * Converts a backend ValidationProblemDetails error key (PascalCase, e.g.
 * "FirstName" or "Addresses[0].Street") into an RHF field path
 * (camelCase, e.g. "firstName" or "addresses.0.street").
 */
function toFieldPath(key: string): string {
  return key
    .split('.')
    .map((segment) => {
      // Split off any [index] suffixes, e.g. "Addresses[0]" -> "Addresses", "[0]"
      const match = segment.match(/^([A-Za-z]+)((?:\[\d+\])*)$/)
      if (!match) return segment

      const [, name, indexes] = match
      const camelName = name.charAt(0).toLowerCase() + name.slice(1)
      const arrayIndexes = indexes.replace(/\[(\d+)\]/g, '.$1')
      return `${camelName}${arrayIndexes}`
    })
    .join('.')
}

/**
 * Applies field-level errors from a 400 ValidationApiError to the RHF form.
 * Returns true if at least one error was mapped to a known field; false if
 * none of the errors could be mapped (caller should show a generic alert).
 */
export function applyValidationErrors(
  error: ValidationApiError,
  setError: UseFormSetError<RegistrationFormValues>,
): boolean {
  let mapped = false

  for (const [key, messages] of Object.entries(error.errors)) {
    if (!messages || messages.length === 0) continue

    const fieldPath = toFieldPath(key)
    setError(fieldPath as keyof RegistrationFormValues, {
      type: 'server',
      message: messages[0],
    })
    mapped = true
  }

  return mapped
}

/**
 * Returns a user-friendly message for an API error, with special handling
 * for 409 Conflict (duplicate email/mobile) responses.
 */
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409) {
      return error.problem?.detail ?? 'A registration with this email or mobile number already exists.'
    }
    if (error.status === 404) {
      return error.problem?.detail ?? 'The requested registration was not found.'
    }
    return error.problem?.detail ?? error.message ?? 'Something went wrong. Please try again.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}
