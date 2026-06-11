import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { createRegistration } from '../../api/registrations'
import { ValidationApiError } from '../../api/client'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { DateInput } from '../../components/DateInput'
import { TextInput } from '../../components/TextInput'
import { AddressFields } from './AddressFields'
import { applyValidationErrors, getApiErrorMessage } from './apiErrorMapper'
import { defaultRegistrationValues, registrationSchema, type RegistrationFormValues } from './schema'

export function RegistrationForm() {
  const navigate = useNavigate()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const methods = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: defaultRegistrationValues,
    mode: 'onBlur',
  })

  const {
    register,
    control,
    handleSubmit,
    setError,
    trigger,
    formState: { errors, isSubmitting },
  } = methods

  // Tracked separately from RHF's displayed errors so the submit button can
  // reflect overall form validity without forcing onBlur/onChange error
  // messages to appear before the user has interacted with a field.
  const formValues = useWatch({ control })
  const isFormValid = useMemo(
    () => registrationSchema.safeParse(formValues).success,
    [formValues],
  )

  async function onSubmit(values: RegistrationFormValues) {
    setSubmitError(null)

    try {
      const response = await createRegistration({
        firstName: values.firstName,
        middleName: values.middleName || null,
        lastName: values.lastName,
        birthDate: values.birthDate,
        mobileNumber: values.mobileNumber,
        email: values.email,
        addresses: values.addresses,
      })

      navigate(`/view/${response.id}`)
    } catch (error) {
      if (error instanceof ValidationApiError) {
        const mapped = applyValidationErrors(error, setError)
        if (!mapped) {
          setSubmitError(getApiErrorMessage(error))
        }
        return
      }

      setSubmitError(getApiErrorMessage(error))
    }
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
        {submitError && (
          <Alert variant="error" title="Registration failed">
            {submitError}
          </Alert>
        )}

        <section>
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Personal information</h2>
            <p className="mt-0.5 text-sm text-slate-500">Your basic personal details.</p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
            <TextInput
              label="First name"
              required
              maxLength={50}
              error={errors.firstName?.message}
              {...register('firstName')}
            />
            <TextInput
              label="Middle name"
              maxLength={50}
              error={errors.middleName?.message}
              {...register('middleName')}
            />
            <TextInput
              label="Last name"
              required
              maxLength={50}
              error={errors.lastName?.message}
              {...register('lastName')}
            />
            <Controller
              control={control}
              name="birthDate"
              render={({ field }) => (
                <DateInput
                  label="Birth date"
                  required
                  error={errors.birthDate?.message}
                  name={field.name}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value)
                    void trigger('birthDate')
                  }}
                  onBlur={field.onBlur}
                  ref={field.ref}
                />
              )}
            />
            <TextInput
              label="Mobile number"
              type="tel"
              required
              maxLength={16}
              placeholder="+201006158123"
              error={errors.mobileNumber?.message}
              {...register('mobileNumber')}
            />
            <TextInput
              label="Email"
              type="email"
              required
              maxLength={254}
              error={errors.email?.message}
              {...register('email')}
            />
          </div>
        </section>

        <AddressFields />

        <div className="flex justify-end border-t border-slate-200 pt-6">
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={!isFormValid}
            className="w-full sm:w-auto"
          >
            Submit registration
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
