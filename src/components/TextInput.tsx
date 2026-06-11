import { forwardRef, type InputHTMLAttributes } from 'react'
import { FieldError } from './FieldError'

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  required?: boolean
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, error, hint, required, id, className = '', ...rest }, ref) => {
    const inputId = id ?? rest.name
    const errorId = error ? `${inputId}-error` : undefined
    const hintId = hint ? `${inputId}-hint` : undefined

    return (
      <div>
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
        <input
          ref={ref}
          id={inputId}
          className={`mt-1.5 block w-full rounded-lg border-0 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 shadow-sm ring-1 ring-inset transition-shadow focus:outline-none focus:ring-2 focus:ring-inset sm:text-sm ${
            error
              ? 'ring-red-300 focus:ring-red-500'
              : 'ring-slate-300 focus:ring-blue-600'
          } ${className}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
          {...rest}
        />
        {hint && !error && (
          <p id={hintId} className="mt-1 text-sm text-gray-500">
            {hint}
          </p>
        )}
        <FieldError id={errorId} message={error} />
      </div>
    )
  },
)

TextInput.displayName = 'TextInput'
