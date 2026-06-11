import { forwardRef, type InputHTMLAttributes } from 'react'
import { FieldError } from './FieldError'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, id, className = '', ...rest }, ref) => {
    const inputId = id ?? rest.name
    const errorId = error ? `${inputId}-error` : undefined

    return (
      <div>
        <div className="flex items-center gap-2.5">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            className={`h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 transition-colors focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={errorId}
            {...rest}
          />
          <label htmlFor={inputId} className="cursor-pointer select-none text-sm font-medium text-slate-700">
            {label}
          </label>
        </div>
        <FieldError id={errorId} message={error} />
      </div>
    )
  },
)

Checkbox.displayName = 'Checkbox'
