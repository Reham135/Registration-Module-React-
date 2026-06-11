import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { RegistrationForm } from './RegistrationForm'

vi.mock('../../api/lookups', () => ({
  getGovernorates: vi.fn().mockResolvedValue([{ id: 1, name: 'Cairo' }]),
  getCities: vi.fn().mockResolvedValue([{ id: 1, name: 'Nasr City', governorateId: 1 }]),
}))

function renderForm() {
  return render(
    <MemoryRouter>
      <RegistrationForm />
    </MemoryRouter>,
  )
}

async function waitForGovernoratesToLoad() {
  await waitFor(() => expect(screen.getByText('Select a governorate')).toBeInTheDocument())
}

describe('RegistrationForm', () => {
  it('renders the personal information and address sections', async () => {
    renderForm()

    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mobile number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()

    await waitForGovernoratesToLoad()
  })

  it('disables the submit button while the form is invalid', async () => {
    renderForm()

    await waitForGovernoratesToLoad()

    expect(screen.getByRole('button', { name: /submit registration/i })).toBeDisabled()
  })

  it('shows a required-field error after the field is touched and left empty', async () => {
    const user = userEvent.setup()
    renderForm()

    await waitForGovernoratesToLoad()

    const firstName = screen.getByLabelText(/first name/i)
    await user.click(firstName)
    await user.tab()

    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument()
  })

  it('shows a character-rule error for an invalid first name', async () => {
    const user = userEvent.setup()
    renderForm()

    await waitForGovernoratesToLoad()

    const firstName = screen.getByLabelText(/first name/i)
    await user.type(firstName, 'John1')
    await user.tab()

    expect(await screen.findByText(/letters, spaces, hyphens, and apostrophes/i)).toBeInTheDocument()
  })
})
