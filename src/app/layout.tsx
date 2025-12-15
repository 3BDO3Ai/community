// import React from "react";
// import "./globals.css";
// import { Montserrat } from "next/font/google";
// import type { ReactNode } from "react";
// const montserrat = Montserrat({
//   subsets: ["latin"],
//   weight: ["300", "400", "500", "600", "700"],
//   variable: "--font-montserrat",
// });
// export const metadata = {
//   title: "Delveng",
//   description: "Delve into engineering",
// };

// export default function RootLayout({ children }: { children: ReactNode }) {
//   return (
//     <html lang="en"  className={montserrat.variable}>
//       <body >
//         {children}
//       </body>
//     </html>
//   );
// }
import "./globals.css";
import { Montserrat } from "next/font/google";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
});

export const metadata = {
  title: "Delveng",
  description: "Delve into engineering",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={montserrat.variable}>
      <body>{children}</body>
    </html>
  );
}
