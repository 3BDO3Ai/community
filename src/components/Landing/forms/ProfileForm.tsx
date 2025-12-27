'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { useUpdateProfile } from '@/hooks/auth/useUpdateProfile';
import { User } from '@/types/User';


interface ProfileFormProps {
  user?: User;
}

interface ProfileFormData {
  full_name: string;
  email: string;
  mobile?: string;
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const t = useTranslations('common');
  const { mutate, isPending } = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>();

  // ✅ fill form from props
  useEffect(() => {
    if (user) {
      reset({
        full_name: user.full_name,
        email: user.email,
        mobile: user.mobile,
      });
    }
  }, [user, reset]);

  const onSubmit = (data: ProfileFormData) => {
    mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-md bg-white rounded-3xl shadow-md p-8 flex flex-col gap-6"
    >
      <h1 className="text-3xl font-bold text-center">
        {t('Profile')}
      </h1>

      {/* Name */}
      <div>
        <input
          {...register('full_name', { required: 'Name is required' })}
          placeholder={t('Name')}
          className="w-full border-b border-gray-300 focus:border-primary outline-none py-3 text-lg"
        />
        {errors.full_name && (
          <p className="text-sm text-red-500 mt-1">
            {errors.full_name.message}
          </p>
        )}
      </div>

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

      {/* Phone */}
      <div>
        <input
          {...register('mobile')}
          placeholder={t('Phone')}
          className="w-full border-b border-gray-300 focus:border-primary outline-none py-3 text-lg"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending || !isDirty}
        className="mt-6 bg-primary text-white rounded-full py-3 text-lg font-bold hover:shadow-lg transition disabled:opacity-60"
      >
        {isPending ? t('loading') : t('Update')}
      </button>
    </form>
  );
}
