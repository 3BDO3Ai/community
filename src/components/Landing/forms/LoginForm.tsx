'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { useLogin } from '@/hooks/auth/useLogin';

interface LoginFormData {
  email: string;
  password: string;
}

export default function LoginForm() {
  const t = useTranslations('common');
  const [showPassword, setShowPassword] = useState(false);

  const { mutate, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = (data: LoginFormData) => {
    mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-md bg-white rounded-3xl shadow-md p-8 flex flex-col gap-6"
    >
      <h1 className="text-3xl font-bold text-center">
        {t('Login')}
      </h1>

      {/* Email */}
      <div>
        <input
          {...register('email', { required: 'Email is required' })}
          type="email"
          placeholder={t('Email')}
          className="w-full border-b border-gray-300 focus:border-primary outline-none py-3 text-lg"
        />
        {errors.email && (
          <p className="text-sm text-red-500 mt-1">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="relative">
        <input
          {...register('password', { required: 'Password is required' })}
          type={showPassword ? 'text' : 'password'}
          placeholder={t('Password')}
          className="w-full border-b border-gray-300 focus:border-primary outline-none py-3 text-lg"
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute top-3 end-2 text-gray-400 hover:text-primary"
        >
          {showPassword ? <Eye /> : <EyeOff />}
        </button>

        {errors.password && (
          <p className="text-sm text-red-500 mt-1">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="mt-6 bg-primary text-white rounded-full py-3 text-lg font-bold hover:shadow-lg transition disabled:opacity-60"
      >
        {isPending ? t('loading') : t('Login')}
      </button>

      <div className="text-sm text-end text-gray-400">
        <a href="/reset-password" className="hover:text-primary">
          {t('ResetPassword')}
        </a>
      </div>
    </form>
  );
}
