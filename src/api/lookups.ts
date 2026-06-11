import { apiRequest } from './client'
import type { CityDto, GovernorateDto } from './types'

export function getGovernorates(): Promise<GovernorateDto[]> {
  return apiRequest<GovernorateDto[]>('/api/lookups/governorates')
}

export function getCities(governorateId: number): Promise<CityDto[]> {
  return apiRequest<CityDto[]>(`/api/lookups/cities?governorateId=${governorateId}`)
}
