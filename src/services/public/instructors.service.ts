import { publicApi} from '@/services/api/public.api'

export const instructorsAPIPagination = (currentPage: number) =>
  publicApi.get(`instructors-paginate?page=${currentPage}`)

export const getAllInstructorsAPI = (categories?: number[]) =>
  publicApi.get('instructors', {
    params: { categories },
  })

export const getInstructorProfileAPI = (id: string) =>
  publicApi.get(`users/${id}/profile`)
