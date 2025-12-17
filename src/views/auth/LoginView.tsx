// 'use client'

// import { useEffect, useState } from 'react'
// import { useForm } from 'react-hook-form'
// import { useRouter } from '@/i18n/routing'
// import { useLogin } from '@/utils/hooks/useAuth'
// import { useUserSelector } from '@/utils/slices/UserSlice'
// import { useTranslations } from 'next-intl'

// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormMessage,
// } from '@/components/ui/form'

// import { Eye, EyeOff } from 'lucide-react'
// import SectionHeader from '@/components/shared/SectionHeader'
// import GoogleLogin from '@/components/auth/login/GoogleLogin'
// import FacebookLoginProvider from '@/components/auth/login/FacebookLogin'
// import Loader from '@/utils/static/Loader'
// import Link from 'next/link'

// interface LoginFormValues {
//   email: string
//   password: string
// }

// export default function LoginView() {
//   const t = useTranslations('common')
//   const router = useRouter()
//   const [showPassword, setShowPassword] = useState(false)
//   const [hasSocialLogins, setHasSocialLogins] = useState(false)

//   const { user } = useUserSelector((state) => state.UserReducer)
//   const { mutate, isPending, isSuccess, isError, error } = useLogin()

//   const form = useForm<LoginFormValues>({
//     defaultValues: {
//       email: '',
//       password: '',
//     },
//   })

//   /* ---------- Social login check ---------- */
//   useEffect(() => {
//     const hasGoogle = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
//     const hasFacebook = !!process.env.NEXT_PUBLIC_FACEBOOK_APP_ID
//     setHasSocialLogins(hasGoogle || hasFacebook)
//   }, [])

//   /* ---------- Submit ---------- */
//   const onSubmit = (data: LoginFormValues) => {
//     mutate(data)
//   }

//   /* ---------- Redirect if logged ---------- */
//   useEffect(() => {
//     const token =
//       localStorage.getItem('auth_token') || localStorage.getItem('token')
//     if (token) router.push('/')
//   }, [router])

//   useEffect(() => {
//     if (isSuccess && user) router.push('/')
//   }, [isSuccess, user, router])

//   return (
//     <section className="flex justify-center items-center py-12 px-4">
//       <div className="w-full max-w-xl flex flex-col gap-8 items-center">
//         <SectionHeader image="/images/icons-v2/plusIcon.svg" word1="LOG" word2="IN" />

//         {/* -------- Social Login -------- */}
//         {hasSocialLogins && (
//           <>
//             <div className="w-full flex flex-col md:flex-row gap-4">
//               <FacebookLoginProvider title="Login with Facebook" classStyle="w-full" />
//               <GoogleLogin title="Login with Google" classStyle="w-full" />
//             </div>
//             <p className="text-lg font-semibold">or</p>
//           </>
//         )}

//         {/* -------- Form -------- */}
//         <Form {...form}>
//           <form
//             onSubmit={form.handleSubmit(onSubmit)}
//             className="w-full bg-white rounded-3xl shadow-md p-8 space-y-5"
//           >
//             {/* Email */}
//             <FormField
//               control={form.control}
//               name="email"
//               rules={{
//                 required: 'Email is required',
//                 pattern: {
//                   value: /^\S+@\S+$/i,
//                   message: 'Invalid email address',
//                 },
//               }}
//               render={({ field }) => (
//                 <FormItem>
//                   <FormControl>
//                     <Input
//                       {...field}
//                       placeholder="Email address"
//                       className="h-14 text-lg border-0 border-b rounded-none focus-visible:ring-0"
//                     />
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Password */}
//             <FormField
//               control={form.control}
//               name="password"
//               rules={{ required: 'Password is required' }}
//               render={({ field }) => (
//                 <FormItem>
//                   <FormControl>
//                     <div className="relative">
//                       <Input
//                         {...field}
//                         type={showPassword ? 'text' : 'password'}
//                         placeholder="Password"
//                         className="h-14 text-lg border-0 border-b rounded-none focus-visible:ring-0 pr-12"
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
//                       >
//                         {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
//                       </button>
//                     </div>
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Error */}
//             {isError && (
//               <p className="text-red-500 text-sm">
//                 {error?.response?.data?.message}
//               </p>
//             )}

//             {/* Submit */}
//             <Button
//               type="submit"
//               disabled={isPending}
//               className="w-full h-14 rounded-full text-lg font-bold bg-[#FF7F24] hover:bg-[#ff6f0f]"
//             >
//               {isPending ? (
//                 <>
//                   {t('loading')} <Loader />
//                 </>
//               ) : (
//                 t('Login')
//               )}
//             </Button>

//             {/* Reset */}
//             <Link
//               href="/reset-password"
//               className="block text-right text-sm text-gray-400 hover:text-blue-500"
//             >
//               {t('ResetPassword')}
//             </Link>
//           </form>
//         </Form>

//         {/* Signup */}
//         <p className="text-sm text-gray-400">
//           Don&apos;t have an account?{' '}
//           <Link href="/intro" className="text-[#FF7F24] font-medium">
//             {t('signup')}
//           </Link>
//         </p>
//       </div>
//     </section>
//   )
// }
