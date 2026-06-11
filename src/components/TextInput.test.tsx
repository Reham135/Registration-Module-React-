import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TextInput } from './TextInput'

describe('TextInput', () => {
  it('associates the label with the input', () => {
    render(<TextInput label="First name" name="firstName" />)

    const input = screen.getByLabelText('First name')
    expect(input).toBeInTheDocument()
  })

  it('shows a red asterisk when required', () => {
    render(<TextInput label="First name" name="firstName" required />)

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('links the error message via aria-describedby and sets aria-invalid', () => {
    render(<TextInput label="Email" name="email" error="Email is required" />)

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')

    const describedBy = input.getAttribute('aria-describedby')
    expect(describedBy).toBe('email-error')

    const error = screen.getByRole('alert')
    expect(error).toHaveAttribute('id', describedBy!)
    expect(error).toHaveTextContent('Email is required')
  })

  it('enforces maxLength so the user cannot type beyond the limit', async () => {
    const user = userEvent.setup()
    render(<TextInput label="First name" name="firstName" maxLength={5} />)

    const input = screen.getByLabelText('First name')
    await user.type(input, 'abcdefgh')

    expect(input).toHaveValue('abcde')
  })

  it('calls onChange as the user types', async () => {
    const user = userEvent.setup()
    const handleChange = vi.fn()
    render(<TextInput label="First name" name="firstName" onChange={handleChange} />)

    await user.type(screen.getByLabelText('First name'), 'Jo')

    expect(handleChange).toHaveBeenCalledTimes(2)
  })
})
