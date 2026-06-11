type AlertVariant = 'error' | 'success' | 'info'

interface AlertProps {
  variant?: AlertVariant
  title?: string
  children: React.ReactNode
}

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  error: 'bg-red-50 text-red-800 ring-1 ring-inset ring-red-200',
  success: 'bg-green-50 text-green-800 ring-1 ring-inset ring-green-200',
  info: 'bg-blue-50 text-blue-800 ring-1 ring-inset ring-blue-200',
}

const ICON_CLASSES: Record<AlertVariant, string> = {
  error: 'text-red-500',
  success: 'text-green-500',
  info: 'text-blue-500',
}

const ICON_PATHS: Record<AlertVariant, string> = {
  error:
    'M18 10A8 8 0 11 2 10a8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z',
  success:
    'M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z',
  info: 'M18 10A8 8 0 11 2 10a8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z',
}

export function Alert({ variant = 'info', title, children }: AlertProps) {
  return (
    <div role="alert" className={`flex gap-3 rounded-lg p-4 text-sm ${VARIANT_CLASSES[variant]}`}>
      <svg
        className={`mt-0.5 h-5 w-5 flex-shrink-0 ${ICON_CLASSES[variant]}`}
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path fillRule="evenodd" d={ICON_PATHS[variant]} clipRule="evenodd" />
      </svg>
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-1' : ''}>{children}</div>
      </div>
    </div>
  )
}
