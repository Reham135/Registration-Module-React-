import { describe, expect, it } from 'vitest'
import { addressSchema, defaultAddress, registrationSchema } from './schema'

function validRegistration(overrides: Partial<Parameters<typeof registrationSchema.parse>[0]> = {}) {
  return {
    firstName: 'John',
    middleName: '',
    lastName: 'Doe',
    birthDate: '1990-01-01',
    mobileNumber: '+201006158123',
    email: 'john.doe@example.com',
    addresses: [{ ...defaultAddress, governorateId: 1, cityId: 1, street: 'Main St', buildingNumber: '12A', flatNumber: '3' }],
    ...overrides,
  }
}

describe('registrationSchema - names', () => {
  it('accepts a valid English name', () => {
    const result = registrationSchema.safeParse(validRegistration())
    expect(result.success).toBe(true)
  })

  it('accepts Arabic names', () => {
    const result = registrationSchema.safeParse(
      validRegistration({ firstName: 'محمد', lastName: 'علي' }),
    )
    expect(result.success).toBe(true)
  })

  it('accepts names with hyphen and apostrophe', () => {
    const result = registrationSchema.safeParse(
      validRegistration({ firstName: "O'Brien", lastName: 'Smith-Jones' }),
    )
    expect(result.success).toBe(true)
  })

  it('rejects names containing digits', () => {
    const result = registrationSchema.safeParse(validRegistration({ firstName: 'John1' }))
    expect(result.success).toBe(false)
  })

  it('rejects first name longer than 50 characters', () => {
    const result = registrationSchema.safeParse(validRegistration({ firstName: 'a'.repeat(51) }))
    expect(result.success).toBe(false)
  })

  it('requires first name and last name', () => {
    const result = registrationSchema.safeParse(validRegistration({ firstName: '', lastName: '' }))
    expect(result.success).toBe(false)
  })

  it('allows middle name to be empty', () => {
    const result = registrationSchema.safeParse(validRegistration({ middleName: '' }))
    expect(result.success).toBe(true)
  })

  it('trims and collapses repeated spaces in names', () => {
    const result = registrationSchema.safeParse(validRegistration({ firstName: '  John   Paul  ' }))
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.firstName).toBe('John Paul')
    }
  })
})

describe('registrationSchema - birth date', () => {
  it('rejects a future birth date', () => {
    const future = new Date()
    future.setFullYear(future.getFullYear() + 1)
    const result = registrationSchema.safeParse(
      validRegistration({ birthDate: future.toISOString().slice(0, 10) }),
    )
    expect(result.success).toBe(false)
  })

  it('rejects someone younger than 20', () => {
    const tooYoung = new Date()
    tooYoung.setFullYear(tooYoung.getFullYear() - 19)
    const result = registrationSchema.safeParse(
      validRegistration({ birthDate: tooYoung.toISOString().slice(0, 10) }),
    )
    expect(result.success).toBe(false)
  })

  it('accepts someone exactly 20 years old', () => {
    const today = new Date()
    const exactly20 = new Date(today.getFullYear() - 20, today.getMonth(), today.getDate())
    const result = registrationSchema.safeParse(
      validRegistration({ birthDate: exactly20.toISOString().slice(0, 10) }),
    )
    expect(result.success).toBe(true)
  })

  it('requires a birth date', () => {
    const result = registrationSchema.safeParse(validRegistration({ birthDate: '' }))
    expect(result.success).toBe(false)
  })
})

describe('registrationSchema - mobile number', () => {
  it('accepts a valid E.164 number', () => {
    const result = registrationSchema.safeParse(validRegistration({ mobileNumber: '+201006158123' }))
    expect(result.success).toBe(true)
  })

  it.each(['01006158123', '+0201006158123', '+20100615812345678', 'abc'])(
    'rejects an invalid mobile number "%s"',
    (mobileNumber) => {
      const result = registrationSchema.safeParse(validRegistration({ mobileNumber }))
      expect(result.success).toBe(false)
    },
  )
})

describe('registrationSchema - email', () => {
  it('accepts a valid email', () => {
    const result = registrationSchema.safeParse(validRegistration({ email: 'user@example.com' }))
    expect(result.success).toBe(true)
  })

  it('rejects an invalid email', () => {
    const result = registrationSchema.safeParse(validRegistration({ email: 'not-an-email' }))
    expect(result.success).toBe(false)
  })

  it('rejects an email longer than 254 characters', () => {
    const longEmail = `${'a'.repeat(250)}@a.com`
    const result = registrationSchema.safeParse(validRegistration({ email: longEmail }))
    expect(result.success).toBe(false)
  })
})

describe('addressSchema', () => {
  it('accepts a valid address', () => {
    const result = addressSchema.safeParse({
      ...defaultAddress,
      governorateId: 1,
      cityId: 1,
      street: 'Main St',
      buildingNumber: '12A',
      flatNumber: '10/2',
    })
    expect(result.success).toBe(true)
  })

  it('requires governorateId and cityId to be set (positive)', () => {
    const result = addressSchema.safeParse({
      ...defaultAddress,
      governorateId: 0,
      cityId: 0,
      street: 'Main St',
      buildingNumber: '12A',
      flatNumber: '3',
    })
    expect(result.success).toBe(false)
  })

  it('trims the street value', () => {
    const result = addressSchema.safeParse({
      ...defaultAddress,
      governorateId: 1,
      cityId: 1,
      street: '  Main St  ',
      buildingNumber: '12A',
      flatNumber: '3',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.street).toBe('Main St')
    }
  })

  it('rejects a street longer than 200 characters', () => {
    const result = addressSchema.safeParse({
      ...defaultAddress,
      governorateId: 1,
      cityId: 1,
      street: 'a'.repeat(201),
      buildingNumber: '12A',
      flatNumber: '3',
    })
    expect(result.success).toBe(false)
  })

  it.each(['12A', '10/2', '12-A', '10 B'])('accepts building number "%s"', (buildingNumber) => {
    const result = addressSchema.safeParse({
      ...defaultAddress,
      governorateId: 1,
      cityId: 1,
      street: 'Main St',
      buildingNumber,
      flatNumber: '3',
    })
    expect(result.success).toBe(true)
  })

  it('rejects a building number longer than 20 characters', () => {
    const result = addressSchema.safeParse({
      ...defaultAddress,
      governorateId: 1,
      cityId: 1,
      street: 'Main St',
      buildingNumber: 'a'.repeat(21),
      flatNumber: '3',
    })
    expect(result.success).toBe(false)
  })

  it('rejects a building number with invalid characters', () => {
    const result = addressSchema.safeParse({
      ...defaultAddress,
      governorateId: 1,
      cityId: 1,
      street: 'Main St',
      buildingNumber: '12@A',
      flatNumber: '3',
    })
    expect(result.success).toBe(false)
  })
})

describe('registrationSchema - addresses array', () => {
  it('requires at least one address', () => {
    const result = registrationSchema.safeParse(validRegistration({ addresses: [] }))
    expect(result.success).toBe(false)
  })

  it('rejects more than 5 addresses', () => {
    const addresses = Array.from({ length: 6 }, (_, i) => ({
      ...defaultAddress,
      governorateId: 1,
      cityId: 1,
      street: `Street ${i}`,
      buildingNumber: '1',
      flatNumber: '1',
      isPrimary: i === 0,
    }))
    const result = registrationSchema.safeParse(validRegistration({ addresses }))
    expect(result.success).toBe(false)
  })

  it('requires the single address to be marked primary', () => {
    const result = registrationSchema.safeParse(
      validRegistration({
        addresses: [
          { ...defaultAddress, governorateId: 1, cityId: 1, street: 'Main St', buildingNumber: '1', flatNumber: '1', isPrimary: false },
        ],
      }),
    )
    expect(result.success).toBe(false)
  })

  it('requires exactly one primary address when there are multiple', () => {
    const baseAddress = { ...defaultAddress, governorateId: 1, cityId: 1, street: 'Main St', buildingNumber: '1', flatNumber: '1' }

    const noPrimary = registrationSchema.safeParse(
      validRegistration({
        addresses: [
          { ...baseAddress, isPrimary: false },
          { ...baseAddress, isPrimary: false },
        ],
      }),
    )
    expect(noPrimary.success).toBe(false)

    const twoPrimary = registrationSchema.safeParse(
      validRegistration({
        addresses: [
          { ...baseAddress, isPrimary: true },
          { ...baseAddress, isPrimary: true },
        ],
      }),
    )
    expect(twoPrimary.success).toBe(false)

    const onePrimary = registrationSchema.safeParse(
      validRegistration({
        addresses: [
          { ...baseAddress, isPrimary: true },
          { ...baseAddress, isPrimary: false },
        ],
      }),
    )
    expect(onePrimary.success).toBe(true)
  })
})
