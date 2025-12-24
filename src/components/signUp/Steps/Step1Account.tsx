import { useFormContext } from 'react-hook-form'
import Input from '@/components/ui/input'
import {Button} from '@/components/ui/button'

export default function Step1Account({ onNext }: { onNext: () => void }) {
  const { register, handleSubmit, watch } = useFormContext()

  const password = watch('password')

  return (
    <form
      onSubmit={handleSubmit(() => onNext())}
      className="w-full max-w-md bg-white p-6 rounded-3xl shadow"
    >
      <Input label="First name" {...register('fname', { required: true })} />
      <Input label="Last name" {...register('lname', { required: true })} />
      <Input label="Email" type="email" {...register('email', { required: true })} />

      <Input label="Password" type="password" {...register('password')} />
      <Input
        label="Confirm Password"
        type="password"
        {...register('password_confirmation', {
          validate: (v) => v === password,
        })}
      />

      <Button type="submit">Continue</Button>
    </form>
  )
}
