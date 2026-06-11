import { describe, expect, it, vi } from 'vitest'
import { ApiError, ValidationApiError } from '../../api/client'
import { applyValidationErrors, getApiErrorMessage } from './apiErrorMapper'

describe('applyValidationErrors', () => {
  it('maps simple PascalCase field names to camelCase', () => {
    const error = new ValidationApiError({
      status: 400,
      title: 'Validation failed',
      errors: { FirstName: ['First name is required'] },
    })
    const setError = vi.fn()

    const mapped = applyValidationErrors(error, setError)

    expect(mapped).toBe(true)
    expect(setError).toHaveBeenCalledWith('firstName', {
      type: 'server',
      message: 'First name is required',
    })
  })

  it('maps nested array field paths', () => {
    const error = new ValidationApiError({
      status: 400,
      title: 'Validation failed',
      errors: { 'Addresses[0].Street': ['Street is required'] },
    })
    const setError = vi.fn()

    applyValidationErrors(error, setError)

    expect(setError).toHaveBeenCalledWith('addresses.0.street', {
      type: 'server',
      message: 'Street is required',
    })
  })

  it('returns false when there are no error entries', () => {
    const error = new ValidationApiError({ status: 400, title: 'Validation failed', errors: {} })
    const setError = vi.fn()

    expect(applyValidationErrors(error, setError)).toBe(false)
    expect(setError).not.toHaveBeenCalled()
  })
})

describe('getApiErrorMessage', () => {
  it('returns the problem detail for a 409 conflict', () => {
    const error = new ApiError(409, { detail: 'Email already registered.' })
    expect(getApiErrorMessage(error)).toBe('Email already registered.')
  })

  it('returns a fallback message for a 409 with no detail', () => {
    const error = new ApiError(409)
    expect(getApiErrorMessage(error)).toMatch(/already exists/i)
  })

  it('returns a fallback message for a 404', () => {
    const error = new ApiError(404)
    expect(getApiErrorMessage(error)).toMatch(/not found/i)
  })

  it('falls back to a generic message for unknown errors', () => {
    expect(getApiErrorMessage('boom')).toBe('Something went wrong. Please try again.')
  })
})
