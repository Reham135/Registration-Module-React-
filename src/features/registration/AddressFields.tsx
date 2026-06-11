import { useEffect, useState } from 'react'
import {
  useFieldArray,
  useFormContext,
  useWatch,
  type Control,
} from 'react-hook-form'
import { getCities, getGovernorates } from '../../api/lookups'
import type { CityDto, GovernorateDto } from '../../api/types'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { SelectInput } from '../../components/SelectInput'
import { TextInput } from '../../components/TextInput'
import { defaultAddress, type RegistrationFormValues } from './schema'

const MAX_ADDRESSES = 5

export function AddressFields() {
  const {
    control,
    register,
    formState: { errors },
    setValue,
    getValues,
  } = useFormContext<RegistrationFormValues>()

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'addresses',
  })

  const [governorates, setGovernorates] = useState<GovernorateDto[]>([])
  const [governoratesError, setGovernoratesError] = useState<string | null>(null)
  const [governoratesLoading, setGovernoratesLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    setGovernoratesLoading(true)
    getGovernorates()
      .then((data) => {
        if (!cancelled) setGovernorates(data)
      })
      .catch(() => {
        if (!cancelled) setGovernoratesError('Failed to load governorates. Please refresh the page.')
      })
      .finally(() => {
        if (!cancelled) setGovernoratesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  function handleAddAddress() {
    append({ ...defaultAddress, isPrimary: false })

    // If this is now the only address, ensure it's primary.
    const currentAddresses = getValues('addresses')
    if (currentAddresses.length === 0) {
      setValue('addresses.0.isPrimary', true)
    }
  }

  function handleRemoveAddress(index: number) {
    const wasPrimary = getValues(`addresses.${index}.isPrimary`)
    remove(index)

    const remaining = getValues('addresses')
    if (remaining.length === 1) {
      setValue('addresses.0.isPrimary', true)
    } else if (wasPrimary && remaining.length > 1) {
      // Promote the first remaining address to primary if the removed one was primary.
      setValue('addresses.0.isPrimary', true)
    }
  }

  function handlePrimaryChange(index: number, checked: boolean) {
    if (!checked) return

    const addresses = getValues('addresses')
    addresses.forEach((_, i) => {
      setValue(`addresses.${i}.isPrimary`, i === index)
    })
  }

  const addressesArrayError =
    typeof errors.addresses?.message === 'string' ? errors.addresses.message : undefined

  return (
    <section>
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Addresses</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Add at least one address. Up to {MAX_ADDRESSES} addresses allowed.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={handleAddAddress}
          disabled={fields.length >= MAX_ADDRESSES}
          className="w-full sm:w-auto"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
          </svg>
          Add address
        </Button>
      </div>

      {addressesArrayError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {addressesArrayError}
        </p>
      )}

      {governoratesError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {governoratesError}
        </p>
      )}

      <div className="mt-5 space-y-5">
        {fields.map((field, index) => (
          <AddressRow
            key={field.id}
            index={index}
            control={control}
            register={register}
            errors={errors}
            governorates={governorates}
            governoratesLoading={governoratesLoading}
            canRemove={fields.length > 1}
            singleAddress={fields.length === 1}
            onRemove={() => handleRemoveAddress(index)}
            onPrimaryChange={(checked) => handlePrimaryChange(index, checked)}
          />
        ))}
      </div>
    </section>
  )
}

interface AddressRowProps {
  index: number
  control: Control<RegistrationFormValues>
  register: ReturnType<typeof useFormContext<RegistrationFormValues>>['register']
  errors: ReturnType<typeof useFormContext<RegistrationFormValues>>['formState']['errors']
  governorates: GovernorateDto[]
  governoratesLoading: boolean
  canRemove: boolean
  singleAddress: boolean
  onRemove: () => void
  onPrimaryChange: (checked: boolean) => void
}

function AddressRow({
  index,
  control,
  register,
  errors,
  governorates,
  governoratesLoading,
  canRemove,
  singleAddress,
  onRemove,
  onPrimaryChange,
}: AddressRowProps) {
  const { setValue } = useFormContext<RegistrationFormValues>()

  const governorateId = useWatch({ control, name: `addresses.${index}.governorateId` })
  const cityId = useWatch({ control, name: `addresses.${index}.cityId` })
  const isPrimary = useWatch({ control, name: `addresses.${index}.isPrimary` })

  const [cities, setCities] = useState<CityDto[]>([])
  const [citiesLoading, setCitiesLoading] = useState(false)
  const [citiesError, setCitiesError] = useState<string | null>(null)

  useEffect(() => {
    if (!governorateId) {
      setCities([])
      return
    }

    let cancelled = false
    setCitiesLoading(true)
    setCitiesError(null)

    getCities(governorateId)
      .then((data) => {
        if (!cancelled) setCities(data)
      })
      .catch(() => {
        if (!cancelled) setCitiesError('Failed to load cities.')
      })
      .finally(() => {
        if (!cancelled) setCitiesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [governorateId])

  function handleGovernorateChange(value: number) {
    setValue(`addresses.${index}.governorateId`, value, { shouldValidate: true })
    // Reset city when governorate changes since the city list depends on it.
    setValue(`addresses.${index}.cityId`, 0, { shouldValidate: true })
  }

  const addressErrors = errors.addresses?.[index]

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-shadow hover:shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">Address {index + 1}</h3>
          {isPrimary && (
            <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
              Primary
            </span>
          )}
        </div>
        {canRemove && (
          <Button type="button" variant="danger" onClick={onRemove}>
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.808a2.75 2.75 0 002.741-2.531l.841-10.518.149.022a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z"
                clipRule="evenodd"
              />
            </svg>
            Remove
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectInput
          label="Governorate"
          required
          placeholder={governoratesLoading ? 'Loading...' : 'Select a governorate'}
          options={governorates.map((g) => ({ value: g.id, label: g.name }))}
          error={addressErrors?.governorateId?.message}
          disabled={governoratesLoading}
          value={governorateId || ''}
          name={`addresses.${index}.governorateId`}
          onChange={(value) => handleGovernorateChange(Number(value))}
        />

        <SelectInput
          label="City"
          required
          placeholder={
            !governorateId ? 'Select a governorate first' : citiesLoading ? 'Loading...' : 'Select a city'
          }
          options={cities.map((c) => ({ value: c.id, label: c.name }))}
          error={addressErrors?.cityId?.message ?? citiesError ?? undefined}
          disabled={!governorateId || citiesLoading}
          value={cityId || ''}
          name={`addresses.${index}.cityId`}
          onChange={(value) =>
            setValue(`addresses.${index}.cityId`, Number(value), { shouldValidate: true })
          }
        />

        <div className="sm:col-span-2">
          <TextInput
            label="Street"
            required
            maxLength={200}
            error={addressErrors?.street?.message}
            {...register(`addresses.${index}.street`)}
          />
        </div>

        <TextInput
          label="Building number"
          required
          maxLength={20}
          error={addressErrors?.buildingNumber?.message}
          {...register(`addresses.${index}.buildingNumber`)}
        />

        <TextInput
          label="Flat number"
          required
          maxLength={20}
          error={addressErrors?.flatNumber?.message}
          {...register(`addresses.${index}.flatNumber`)}
        />

        <div className="sm:col-span-2 sm:border-t sm:border-slate-200 sm:pt-4">
          <Checkbox
            label="Primary address"
            error={addressErrors?.isPrimary?.message}
            disabled={singleAddress}
            checked={!!isPrimary}
            onChange={(e) => {
              if (singleAddress) return
              onPrimaryChange(e.target.checked)
            }}
          />
        </div>
      </div>
    </div>
  )
}
