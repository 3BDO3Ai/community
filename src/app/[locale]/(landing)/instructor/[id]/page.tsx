
import InstructorDetailsComponent from '@/components/Landing/instructor/InstructorDetailsComponent/InstructorDetailsComponent';
const InstructorDetailsPage = async ({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) => {
  const { locale, id } = await params;
  return <InstructorDetailsComponent locale={locale} instructorId={id} />;
};

export default InstructorDetailsPage;
