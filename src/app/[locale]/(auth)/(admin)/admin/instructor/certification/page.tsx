import { CertificationsTable } from '@/components/admin/certifications';
import { useTranslations } from 'next-intl';

export default function CertificationPage() {
  const t = useTranslations("adminInstructorShell");
  
  return (
    <div className="flex flex-col gap-3 sm:gap-[12px] p-3 sm:p-[24px]">
      <div className="flex items-center">
        <h1
          style={{
            fontFamily: 'Montserrat',
            fontWeight: 600,
            fontSize: '18px',
            lineHeight: '26px',
            color: '#0D0D0D',
          }}
          className="sm:text-[20px]"
        >
          {t("certifications")}
        </h1>
      </div>

      <CertificationsTable />
    </div>
  );
}
