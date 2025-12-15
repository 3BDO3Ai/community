import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createCourse } from '@/services/instructor/courses.api'

export const useCreateCourse = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['instructor-courses'],
      })
    },
  })
}
