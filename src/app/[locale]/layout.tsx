// // import { NextIntlClientProvider,useMessages } from 'next-intl'
// // import AppProviders from '@/providers/AppProviders'

// // export default function LocaleLayout({
// //   children,
// //   params,
// // }: {
// //   children: React.ReactNode
// //   params: { locale: string }
// // }) {
// //   const dir = params.locale === 'ar' ? 'rtl' : 'ltr'
// //  const messages = useMessages();
// //  console.log(messages.messages);
// //   return (
// //     <html lang={params.locale} dir={dir}>
// //       <body>
// //         <NextIntlClientProvider locale={params.locale} messages={messages}>
// //           <AppProviders>{children}</AppProviders>
// //         </NextIntlClientProvider>
// //       </body>
// //     </html>
// //   )
// // }
// import { NextIntlClientProvider, useMessages } from "next-intl";
// import AppProviders from "@/providers/AppProviders";

// export default function LocaleLayout({
//   children,
//   params,
// }: {
//   children: React.ReactNode;
//   params: { locale: string };
// }) {
//   const dir = params.locale === "ar" ? "rtl" : "ltr";
//   const messages = useMessages();

//   return (
//     <div lang={params.locale} dir={dir}>
//       <NextIntlClientProvider
//         locale={params.locale}
//         messages={messages}
//       >
//         <AppProviders>{children}</AppProviders>
//       </NextIntlClientProvider>
//     </div>
//   );
// }
import { NextIntlClientProvider, useMessages } from "next-intl"
import AppProviders from "@/providers/AppProviders"
import { Toaster } from "sonner"

export default function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  const messages = useMessages()
  const dir = params.locale === "ar" ? "rtl" : "ltr"

  return (
    <div lang={params.locale} dir={dir} className="bg-[#f2f2f2]">
      <NextIntlClientProvider locale={params.locale} messages={messages}>
        <AppProviders>{children}</AppProviders>
        <Toaster />
      </NextIntlClientProvider>
    </div>
  )
}
