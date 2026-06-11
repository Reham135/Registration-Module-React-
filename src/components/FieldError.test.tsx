import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FieldError } from './FieldError'

describe('FieldError', () => {
  it('renders nothing when there is no message', () => {
    const { container } = render(<FieldError id="email-error" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders the message with role="alert" and the given id', () => {
    render(<FieldError id="email-error" message="Email is required" />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Email is required')
    expect(alert).toHaveAttribute('id', 'email-error')
  })
})
