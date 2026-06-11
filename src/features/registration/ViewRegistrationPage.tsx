import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getRegistration } from '../../api/registrations'
import type { RegistrationDto } from '../../api/types'
import { Alert } from '../../components/Alert'
import { getApiErrorMessage } from './apiErrorMapper'

export function ViewRegistrationPage() {
  const { id } = useParams<{ id: string }>()
  const [registration, setRegistration] = useState<RegistrationDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!id) return

    let cancelled = false
    setIsLoading(true)
    setError(null)

    getRegistration(id)
      .then((data) => {
        if (!cancelled) setRegistration(data)
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Registration Details
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Review the information that was submitted.
          </p>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-8">
          {isLoading && (
            <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
              <span
                className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600"
                aria-hidden="true"
              />
              Loading registration...
            </div>
          )}

          {!isLoading && error && (
            <Alert variant="error" title="Unable to load registration">
              {error}
            </Alert>
          )}

          {!isLoading && !error && registration && (
            <div className="space-y-8">
              <section>
                <h2 className="text-base font-semibold text-slate-900">Personal information</h2>
                <div className="mt-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:p-5">
                  <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                    <DetailItem label="First name" value={registration.firstName} />
                    <DetailItem label="Middle name" value={registration.middleName ?? '-'} />
                    <DetailItem label="Last name" value={registration.lastName} />
                    <DetailItem label="Birth date" value={registration.birthDate} />
                    <DetailItem label="Mobile number" value={registration.mobileNumber} />
                    <DetailItem label="Email" value={registration.email} />
                  </dl>
                </div>
              </section>

              <section>
                <h2 className="text-base font-semibold text-slate-900">
                  Addresses
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    ({registration.addresses.length})
                  </span>
                </h2>
                <div className="mt-3 space-y-4">
                  {registration.addresses.map((address, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-200 p-4 sm:p-5"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-900">
                          Address {index + 1}
                        </h3>
                        {address.isPrimary && (
                          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                            Primary
                          </span>
                        )}
                      </div>
                      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                        <DetailItem label="Street" value={address.street} />
                        <DetailItem label="Building number" value={address.buildingNumber} />
                        <DetailItem label="Flat number" value={address.flatNumber} />
                      </dl>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          <div className="mt-8 border-t border-slate-100 pt-6">
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-800"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M17 10a.75.75 0 01-.75.75H5.66l4.1 3.95a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08l-4.1 3.95h10.59A.75.75 0 0117 10z"
                  clipRule="evenodd"
                />
              </svg>
              Back to registration form
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  )
}
