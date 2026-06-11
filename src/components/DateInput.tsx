import { forwardRef, useEffect, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { format, isValid, parse } from 'date-fns'
import { FieldError } from './FieldError'

interface DateInputProps {
  label: string
  name: string
  value?: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  required?: boolean
  disabled?: boolean
}

const DATE_FORMAT = 'yyyy-MM-dd'

export const DateInput = forwardRef<HTMLButtonElement, DateInputProps>(
  ({ label, name, value, onChange, onBlur, error, required, disabled }, ref) => {
    const inputId = name
    const errorId = error ? `${inputId}-error` : undefined
    const [open, setOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    const parsedDate = value ? parse(value, DATE_FORMAT, new Date()) : undefined
    const selectedDate = parsedDate && isValid(parsedDate) ? parsedDate : undefined

    useEffect(() => {
      if (!open) return

      function handlePointerDown(event: MouseEvent) {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setOpen(false)
          onBlur?.()
        }
      }

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape') setOpen(false)
      }

      document.addEventListener('mousedown', handlePointerDown)
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        document.removeEventListener('mousedown', handlePointerDown)
        document.removeEventListener('keydown', handleKeyDown)
      }
    }, [open, onBlur])

    function handleSelect(date: Date | undefined) {
      onChange(date ? format(date, DATE_FORMAT) : '')
      setOpen(false)
    }

    const today = new Date()

    return (
      <div ref={containerRef} className="relative">
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>

        <button
          ref={ref}
          type="button"
          id={inputId}
          disabled={disabled}
          onClick={() => setOpen((isOpen) => !isOpen)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={errorId}
          className={`mt-1.5 flex w-full items-center gap-2.5 rounded-lg border-0 bg-white px-3.5 py-2.5 text-left shadow-sm ring-1 ring-inset transition-shadow focus:outline-none focus:ring-2 focus:ring-inset disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 sm:text-sm ${
            error ? 'ring-red-300 focus:ring-red-500' : 'ring-slate-300 focus:ring-blue-600'
          }`}
        >
          <svg className="h-4 w-4 shrink-0 text-slate-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5a1.25 1.25 0 00-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5a1.25 1.25 0 00-1.25-1.25H4.75z"
              clipRule="evenodd"
            />
          </svg>
          <span className={selectedDate ? 'text-slate-900' : 'text-slate-400'}>
            {selectedDate ? format(selectedDate, 'dd MMM yyyy') : 'Select date'}
          </span>
        </button>

        {open && (
          <div className="absolute z-20 mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={handleSelect}
              defaultMonth={selectedDate ?? new Date(today.getFullYear() - 20, today.getMonth(), 1)}
              captionLayout="dropdown"
              startMonth={new Date(today.getFullYear() - 100, 0)}
              endMonth={today}
              disabled={{ after: today }}
              showOutsideDays
            />
          </div>
        )}

        <FieldError id={errorId} message={error} />
      </div>
    )
  },
)

DateInput.displayName = 'DateInput'
