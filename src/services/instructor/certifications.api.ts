import { api } from '../api/auth.api';

export interface CertificationStudent {
  id: number;
  full_name: string | null;
  email: string;
  avatar: string;
}

export interface CertificationCourse {
  id: number;
  title: string;
  image: string;
}

export interface CertificationQuiz {
  id: number;
  title: string;
  passing_grade: number;
}

export interface CertificationDownloadUrls {
  pdf: string;
  view: string;
}

export interface Certification {
  id: number;
  certificate_id: number;
  student: CertificationStudent;
  course: CertificationCourse;
  quiz: CertificationQuiz;
  score: number;
  status: 'passed' | 'failed' | 'not published';
  issued_date: number;
  certificate_url: string;
  download_urls: CertificationDownloadUrls;
}

export interface CertificationsSummary {
  total_certificates: number;
  unique_students: number;
  courses_with_certificates: number;
  average_score: number;
  status_breakdown: {
    passed: number;
    failed: number;
    'not published': number;
  };
}

export interface CertificationsResponse {
  success: boolean;
  status: string;
  message: string;
  data: {
    certificates: Certification[];
    summary: CertificationsSummary;
  };
}

export interface CertificationDetails {
  id: number;
  student_id: number;
  student_name: string;
  student_email: string;
  course_id: number;
  course_name: string;
  certificate_number: string;
  issue_date: string;
  status: string;
  completion_date: string;
  certificate_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CertificationDetailsResponse {
  status: number;
  message: string;
  data: CertificationDetails;
}

export interface CertificationsAnalytics {
  total_certifications: number;
  issued_this_month: number;
  pending_certifications: number;
  completion_rate: number;
}

export interface CertificationsAnalyticsResponse {
  status: number;
  message: string;
  data: CertificationsAnalytics;
}


export const getCertifications = async (): Promise<{ certificates: Certification[]; summary: CertificationsSummary }> => {
  const response = await api.get<CertificationsResponse>(
    '/instructor/certifications'
  );
  return response.data.data;
};


export const getCertificationsAnalytics =
  async (): Promise<CertificationsAnalytics> => {
    const response = await api.get<CertificationsAnalyticsResponse>(
      '/instructor/certifications/analytics'
    );
    return response.data.data;
  };


export const getCertificateDetails = async (
  certificateId: number
): Promise<CertificationDetails> => {
  const response = await api.get<CertificationDetailsResponse>(
    `/instructor/certifications/${certificateId}`
  );
  return response.data.data;
};

export const deleteCertificate = async (certificateId: number): Promise<void> => {
  await api.delete(`/instructor/certifications/${certificateId}`);
};

export const releaseCertificate = async (certificateId: number): Promise<void> => {
  await api.post(`/instructor/certifications/${certificateId}/release`);
};


export const reissueCertificate = async (certificateId: number): Promise<void> => {
  await api.post(`/instructor/certifications/${certificateId}/reissue`);
};
