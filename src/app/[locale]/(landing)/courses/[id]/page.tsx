import CourseDetailsModule from '@/components/Landing/courses/coursesDetails/CourseDetailsModule';

const CourseIdPage = async ({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) => {
  const { courseId } = await params;
  return <CourseDetailsModule courseId={courseId} />;
};

export default CourseIdPage;
