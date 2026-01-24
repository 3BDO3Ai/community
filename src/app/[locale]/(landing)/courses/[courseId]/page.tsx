import CourseDetailsModule from '@/components/Landing/courses/coursesDetails/CourseDetailsModule';

const CourseIdPage = async ({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) => {
  const { courseId } = await params;
  console.log('Rendering CourseIdPage with courseId:', courseId);
  return <CourseDetailsModule courseId={courseId} />;
};

export default CourseIdPage;
