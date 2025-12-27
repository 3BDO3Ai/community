import { useFormContext } from 'react-hook-form';
import Input from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function Step1Account({ onNext }: { onNext: () => void }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useFormContext();

  const password = watch('password');

  return (
    <form
      onSubmit={handleSubmit(() => onNext())}
      className="w-full max-w-md bg-white p-6 rounded-3xl shadow space-y-4"
    >
      <Input
        label="First name"
        error={errors.fname?.message as string | undefined}
        {...register('fname', {
          required: 'First name is required',
        })}
      />

      <Input
        label="Last name"
        error={errors.lname?.message as string | undefined}
        {...register('lname', {
          required: 'Last name is required',
        })}
      />

      <Input
        label="Email"
        type="email"
        error={errors.email?.message as string | undefined}
        {...register('email', {
          required: 'Email is required',
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Invalid email address',
          },
        })}
      />

      <Input
        label="Password"
        type="password"
        error={errors.password?.message as string | undefined}
        {...register('password', {
          required: 'Password is required',
          minLength: {
            value: 8,
            message: 'Password must be at least 8 characters',
          },
        })}
      />

      <Input
        label="Confirm Password"
        type="password"
        error={errors.password_confirmation?.message as string | undefined}
        {...register('password_confirmation', {
          required: 'Confirm password is required',
          validate: (value) =>
            value === password || 'Passwords do not match',
        })}
      />

      <Button type="submit">Continue</Button>
    </form>
  );
}
