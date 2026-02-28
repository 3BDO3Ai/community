"use client";

import { useState } from "react";
import Image from "next/image";
import { BookOpen, Trophy, Medal, Award, Download, ChevronLeft, ChevronRight, Clock, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAcademicRecords,
  useStudentCourses,
} from "@/hooks/student/useStudentDashboard";
import StatCard from "@/components/student/dashboard/StatCard";
import StudentCourseCard from "@/components/student/courses/StudentCourseCard";
import type { StudentCertificate } from "@/types/student/dashboard.types";

type SubTab = "history" | "certificates";

export default function AcademicRecordsView() {
  const [subTab, setSubTab] = useState<SubTab>("history");
  const [certPage, setCertPage] = useState(1);

  const { data: records, isLoading: recordsLoading } = useAcademicRecords();
  const { data: coursesData } = useStudentCourses(1);

  const academicCourses = coursesData?.courses ?? [];

  // Extract and flatten all certificates from academic records
  const allCertificates: StudentCertificate[] = (records?.academic_records ?? [])
    .flatMap((record) =>
      record.certificates.map((cert) => ({
        id: cert.id,
        course_id: record.course_id,
        course_title: record.course_title,
        grade: 0,
        certificate_image: cert.certificate_image_url,
        download_url: cert.download_url,
        verified_by: "Delveng",
        verification_code: "",
        issued_at: new Date(cert.issued_date * 1000).toISOString(),
      }))
    )
    .slice((certPage - 1) * 4, certPage * 4); // Paginate manually

  const certTotalPages = Math.ceil((records?.academic_records ?? []).flatMap(r => r.certificates).length / 4) || 1;

  if (recordsLoading) {
    return <AcademicRecordsSkeleton />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5] mb-4">
          Summary
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={BookOpen}
            value={`${records?.summary?.overall_gpa?.toFixed(2) ?? "0.00"} / 4.00`}
            label="Overall GPA"
            iconBgColor="#fff0e5"
            iconColor="#ff7f24"
          />
          <StatCard
            icon={Trophy}
            value={records?.summary?.total_completed_courses ?? 0}
            label="Completed Courses"
            iconBgColor="#d7ffeb"
            iconColor="#11a75c"
          />
          <StatCard
            icon={Medal}
            value={records?.summary?.total_credits_earned ?? 0}
            label="Credits Earned"
            iconBgColor="#e5ebff"
            iconColor="#0027b2"
          />
          <StatCard
            icon={Award}
            value={records?.summary?.total_quiz_attempts ?? 0}
            label="Quiz Attempts"
            iconBgColor="#f2f2f2"
            iconColor="#666"
          />
        </div>
      </div>

      <div>
        <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5] mb-4">
          Academic Records
        </h2>
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setSubTab("history")}
            className={`
              px-6 h-10 rounded-full font-montserrat font-semibold text-sm transition-colors
              ${subTab === "history"
                ? "bg-[#ff7f24] text-white"
                : "bg-[#f5f7fa] text-[#0d0d0d] hover:bg-[#ebedf0]"
              }
            `}
          >
            Academic History
          </button>
          <button
            onClick={() => setSubTab("certificates")}
            className={`
              px-6 h-10 rounded-full font-montserrat font-semibold text-sm transition-colors
              ${subTab === "certificates"
                ? "bg-[#ff7f24] text-white"
                : "bg-[#f5f7fa] text-[#0d0d0d] hover:bg-[#ebedf0]"
              }
            `}
          >
            Certificates
          </button>
        </div>

        {subTab === "history" && (
          <>
            {academicCourses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {academicCourses.map((course) => (
                  <StudentCourseCard key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-[#e6e6e6] p-12 text-center">
                <BookOpen className="size-12 mx-auto text-[#ccc] mb-4" />
                <p className="font-montserrat text-base text-[#666]">
                  No academic history available yet.
                </p>
              </div>
            )}
          </>
        )}

        {subTab === "certificates" && (
          <>
            {recordsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-[360px] rounded-xl" />
                ))}
              </div>
            ) : allCertificates.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {allCertificates.map((cert) => (
                    <CertificateCard key={cert.id} certificate={cert} />
                  ))}
                </div>
                {certTotalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-6">
                    <button
                      onClick={() => setCertPage(Math.max(1, certPage - 1))}
                      disabled={certPage === 1}
                      className="size-10 rounded-full border border-[#e6e6e6] flex items-center justify-center hover:bg-[#f5f7fa] disabled:opacity-40 transition-colors"
                    >
                      <ChevronLeft className="size-5 text-[#666]" />
                    </button>
                    {Array.from({ length: certTotalPages }, (_, i) => i + 1)
                      .slice(Math.max(0, certPage - 3), certPage + 2)
                      .map((p) => (
                        <button
                          key={p}
                          onClick={() => setCertPage(p)}
                          className={`
                            size-10 rounded-full font-montserrat font-medium text-sm transition-colors
                            ${p === certPage
                              ? "bg-[#ff7f24] text-white"
                              : "border border-[#e6e6e6] text-[#666] hover:bg-[#f5f7fa]"
                            }
                          `}
                        >
                          {String(p).padStart(2, "0")}
                        </button>
                      ))}
                    <button
                      onClick={() => setCertPage(Math.min(certTotalPages, certPage + 1))}
                      disabled={certPage === certTotalPages}
                      className="size-10 rounded-full bg-[#ff7f24] flex items-center justify-center hover:bg-[#e66d15] disabled:opacity-40 transition-colors"
                    >
                      <ChevronRight className="size-5 text-white" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-xl border border-[#e6e6e6] p-12 text-center">
                <Award className="size-12 mx-auto text-[#ccc] mb-4" />
                <p className="font-montserrat text-base text-[#666]">
                  No certificates earned yet. Complete courses to earn certificates!
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function CertificateCard({ certificate }: { certificate: StudentCertificate }) {
  return (
    <div className="space-y-3">
      <div className="relative w-full aspect-[4/3] rounded-xl border-2 border-[#ff7f24] overflow-hidden bg-white">
        <Image
          src={certificate.certificate_image || "/images/icons/certificate-placeholder.png"}
          alt={`Certificate - ${certificate.course_title}`}
          fill
          className="object-contain p-4"
        />
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-montserrat font-bold text-base text-[#0d0d0d] leading-tight">
            Certificate of Completion – {certificate.course_title}
          </h4>
          <div className="flex items-center gap-4 mt-2 text-[#999]">
            <span className="inline-flex items-center gap-1 font-montserrat text-xs">
              <Clock className="size-3" />
              Issued: {formatDate(certificate.issued_at)}
            </span>
            <span className="inline-flex items-center gap-1 font-montserrat text-xs">
              <ShieldCheck className="size-3" />
              Verified by: {certificate.verified_by || "Engineering Institute"}
            </span>
          </div>
        </div>
        <a
          href={certificate.download_url || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 border border-[#ff7f24] text-[#ff7f24] font-montserrat font-semibold text-sm px-4 h-9 rounded-lg hover:bg-[#fff0e5] transition-colors shrink-0"
        >
          Download
          <Download className="size-4" />
        </a>
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function AcademicRecordsSkeleton() {
  return (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-10 w-48 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[83px] rounded-xl" />
          ))}
        </div>
      </div>
      <div>
        <Skeleton className="h-10 w-64 mb-4" />
        <div className="flex gap-3 mb-6">
          <Skeleton className="h-10 w-36 rounded-full" />
          <Skeleton className="h-10 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-[300px] rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
