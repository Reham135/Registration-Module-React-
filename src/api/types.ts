// Types mirroring the backend contract (camelCase JSON)

export interface AddressDto {
  governorateId: number
  cityId: number
  street: string
  buildingNumber: string
  flatNumber: string
  isPrimary: boolean
}

export interface RegistrationDto {
  id: number
  firstName: string
  middleName: string | null
  lastName: string
  birthDate: string // "yyyy-MM-dd"
  mobileNumber: string
  email: string
  addresses: AddressDto[]
}

export interface CreateRegistrationRequest {
  firstName: string
  middleName?: string | null
  lastName: string
  birthDate: string // "yyyy-MM-dd"
  mobileNumber: string
  email: string
  addresses: AddressDto[]
}

export interface CreateRegistrationResponse {
  id: number
}

export interface GovernorateDto {
  id: number
  name: string
}

export interface CityDto {
  id: number
  name: string
  governorateId: number
}

// RFC 7807 ProblemDetails
export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  [key: string]: unknown
}

// ASP.NET Core ValidationProblemDetails (400)
export interface ValidationProblemDetails extends ProblemDetails {
  errors: Record<string, string[]>
}
