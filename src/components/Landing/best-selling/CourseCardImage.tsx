import Image from 'next/image';
import { useState } from 'react';
import { BestSellingCourse } from '@/types/BestSellingCourse';

export default function CourseCardImage({ course }: { course: BestSellingCourse }) {
  const [loading, setLoading] = useState(true);

  const src =
    course.image && !['null', 'undefined', ''].includes(course.image)
      ? course.image
      : '/logo.png';

  return (
    <div className="relative w-20 h-20 rounded-lg border border-[#F0F3FF] flex items-center justify-center bg-gray-50">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-orange-500" />
        </div>
      )}

      <Image
        src={src}
        alt={course.title}
        width={64}
        height={64}
        className={`rounded-full object-cover ${
          loading ? 'opacity-0' : 'opacity-100'
        }`}
        onLoad={() => setLoading(false)}
        onError={() => setLoading(false)}
        unoptimized
      />
    </div>
  );
}
