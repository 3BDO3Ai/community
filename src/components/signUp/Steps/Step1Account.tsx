import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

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
      <div className="space-y-2">
        <Label htmlFor="fname">First name</Label>
        <Input
          id="fname"
          {...register('fname', {
            required: 'First name is required',
          })}
        />
        {errors.fname?.message && (
          <p className="text-sm text-destructive">{errors.fname.message as string}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="lname">Last name</Label>
        <Input
          id="lname"
          {...register('lname', {
            required: 'Last name is required',
          })}
        />
        {errors.lname?.message && (
          <p className="text-sm text-destructive">{errors.lname.message as string}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Invalid email address',
            },
          })}
        />
        {errors.email?.message && (
          <p className="text-sm text-destructive">{errors.email.message as string}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          {...register('password', {
            required: 'Password is required',
            minLength: {
              value: 8,
              message: 'Password must be at least 8 characters',
            },
          })}
        />
        {errors.password?.message && (
          <p className="text-sm text-destructive">{errors.password.message as string}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password_confirmation">Confirm Password</Label>
        <Input
          id="password_confirmation"
          type="password"
          {...register('password_confirmation', {
            required: 'Confirm password is required',
            validate: (value) =>
              value === password || 'Passwords do not match',
          })}
        />
        {errors.password_confirmation?.message && (
          <p className="text-sm text-destructive">{errors.password_confirmation.message as string}</p>
        )}
      </div>

      <Button type="submit">Continue</Button>
    </form>
  );
}
