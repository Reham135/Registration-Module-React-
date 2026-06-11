import { Listbox, ListboxButton, ListboxOption, ListboxOptions, Label } from '@headlessui/react'
import { FieldError } from './FieldError'

export interface SelectOption {
  value: string | number
  label: string
}

interface SelectInputProps {
  label: string
  error?: string
  options: SelectOption[]
  placeholder?: string
  required?: boolean
  disabled?: boolean
  value: string | number
  onChange: (value: string | number) => void
  name?: string
}

export function SelectInput({
  label,
  error,
  options,
  placeholder,
  required,
  disabled,
  value,
  onChange,
  name,
}: SelectInputProps) {
  const selectId = name
  const errorId = error ? `${selectId}-error` : undefined
  const selected = options.find((option) => option.value === value)

  return (
    <div>
      <Listbox value={value} onChange={onChange} disabled={disabled} as="div" className="group">
        <Label htmlFor={selectId} className="block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </Label>
        <div className="relative mt-1.5">
          <ListboxButton
            id={selectId}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={errorId}
            className={`flex w-full items-center justify-between gap-2 rounded-lg border-0 bg-white px-3.5 py-2.5 text-left shadow-sm ring-1 ring-inset transition-shadow focus:outline-none focus:ring-2 focus:ring-inset disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 sm:text-sm ${
              error ? 'ring-red-300 focus:ring-red-500' : 'ring-slate-300 focus:ring-blue-600'
            }`}
          >
            <span className={`truncate ${selected ? 'text-slate-900' : 'text-slate-400'}`}>
              {selected ? selected.label : (placeholder ?? 'Select...')}
            </span>
            <svg
              className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-data-[open]:rotate-180"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M5.22 7.22a.75.75 0 011.06 0L10 10.94l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.22 8.28a.75.75 0 010-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </ListboxButton>

          <ListboxOptions
            anchor="bottom start"
            transition
            className="z-30 mt-1 max-h-60 w-[var(--button-width)] divide-y divide-slate-100 overflow-auto rounded-lg bg-white py-1 text-sm shadow-lg ring-1 ring-slate-200 transition duration-100 ease-out [--anchor-gap:4px] focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
          >
            {options.length === 0 ? (
              <div className="px-3.5 py-2 text-slate-400">No options available</div>
            ) : (
              options.map((option) => (
                <ListboxOption
                  key={option.value}
                  value={option.value}
                  className="group/option flex cursor-pointer items-center justify-between px-3.5 py-2 text-slate-700 data-[focus]:bg-blue-50 data-[selected]:font-semibold data-[selected]:text-blue-700"
                >
                  {option.label}
                  <svg
                    className="hidden h-4 w-4 text-blue-600 group-data-[selected]/option:block"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                      clipRule="evenodd"
                    />
                  </svg>
                </ListboxOption>
              ))
            )}
          </ListboxOptions>
        </div>
      </Listbox>
      <FieldError id={errorId} message={error} />
    </div>
  )
}
