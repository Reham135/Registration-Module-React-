import { RegistrationForm } from './RegistrationForm'

export function RegisterPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            New Registration
          </h1>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <RegistrationForm />
        </div>
      </div>
    </div>
  )
}
