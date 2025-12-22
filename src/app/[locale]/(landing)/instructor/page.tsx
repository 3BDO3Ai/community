import InstructorsPageView from '@/components/Landing/instructor/InstructorsPageView'

export default function Page({
  params,
}: {
  params: { locale: string }
}) {
  return <InstructorsPageView locale={params.locale} />
}
