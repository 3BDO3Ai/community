'use client';

import React, { useState } from 'react';
import {Button} from '@/components/ui/button'
// import { useSignUp } from '@/utils/hooks/useAuth';
import Card from '@/components/shared/Card';
import SectionHeader from '@/components/shared/SectionHeader';
import { useRecommendedCourses } from '@/hooks/customized/useRecommendedCourses';
// import { userData } from '@/utils/types/types';

type FormData = any & { category_id?: number; course_id?: number };

interface SignupStep4Props {
  formData: FormData;
  surveyAnswers: { survey_id: number; answer_id: number }[] | null;
}

const SignupStep4 = ({ formData, surveyAnswers: _surveyAnswers }: SignupStep4Props) => {
//   const { mutate, isPending, ErrorCheck } = useSignUp();
  const [selectedCourseId, setSelectedCourseId] = useState<number>(0);

  const { courses, isLoading } = useRecommendedCourses(formData.category_id);

  const handleSubmit = () => {
    // mutate({
    //   ...formData,
    //   course_id: selectedCourseId,
    //   answers: surveyAnswers,
    // } as any);
  };

  return (
    <section className="my-16">
      <SectionHeader
        image="/images/icons-v2/plusIcon.svg"
        word1="recommendations"
        word2="for you"
        classStyle="flex-col"
        autoSize
      />

      {isLoading ? (
        <p className="text-center mt-10">Loading courses...</p>
      ) : (
        <div className="flex flex-wrap gap-8 justify-center my-10">
          {courses.map((course) => (
            <Card
              key={course.id}
              {...course}
              isActive={course.id === selectedCourseId}
              onClick={() => setSelectedCourseId(course.id)}
            />
          ))}
        </div>
      )}

      <Button
        onClick={handleSubmit}
        // disabled={isPending || !selectedCourseId}
        className="text-[20px] font-bold w-[60%] md:w-[38%] mx-auto block bg-secondary"
      >
        {/* {isPending ? 'Submitting...' : 'Submit'} */}
        Submit
      </Button>

      {/* {ErrorCheck && <p className="text-red-500 text-center mt-4">{ErrorCheck}</p>} */}
    </section>
  );
};

export default SignupStep4;
