import { apiRequest } from './client'
import type { CreateRegistrationRequest, CreateRegistrationResponse, RegistrationDto } from './types'

export function createRegistration(
  payload: CreateRegistrationRequest,
): Promise<CreateRegistrationResponse> {
  return apiRequest<CreateRegistrationResponse>('/api/registrations', {
    method: 'POST',
    body: payload,
  })
}

export function getRegistration(id: number | string): Promise<RegistrationDto> {
  return apiRequest<RegistrationDto>(`/api/registrations/${id}`)
}
