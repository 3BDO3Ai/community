import { useForm } from 'react-hook-form'

export interface SignupFormValues {
  fname: string
  lname: string
  email: string
  password: string
  password_confirmation: string
  category_id: number
  course_id: number
  answers: { survey_id: number; answer_id: number }[]
}

export const useSignupForm = () => {
  return useForm<SignupFormValues>({
    mode: 'onBlur',
    defaultValues: {
      fname: '',
      lname: '',
      email: '',
      password: '',
      password_confirmation: '',
      category_id: 0,
      course_id: 0,
      answers: [],
    },
  })
}
