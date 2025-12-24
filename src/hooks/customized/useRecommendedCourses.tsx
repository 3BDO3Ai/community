import { useEffect, useState } from 'react';

export const useRecommendedCourses = (categoryId?: number) => {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!categoryId) return;

    const fetchCourses = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/recommended-courses/${categoryId}`);
        const json = await res.json();
        setCourses(json?.data?.courses || []);
      } catch (error) {
        console.error(error);
        setCourses([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, [categoryId]);

  return { courses, isLoading };
};
