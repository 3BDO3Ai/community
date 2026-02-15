import { ReviewsTable } from '@/components/admin/reviews';
import { useTranslations } from 'next-intl';

export default function ReviewsPage() {
  const t = useTranslations("adminInstructorShell");
  
  return (
    <div className="flex flex-col gap-3 sm:gap-[12px] p-3 sm:p-[24px]">
      <div className="flex items-center justify-between">
        <h1
          style={{
            fontFamily: 'Montserrat',
            fontWeight: 600,
            fontSize: '20px',
            lineHeight: '1.5',
            color: '#0D0D0D',
          }}
        >
          {t("reviews")}
        </h1>
      </div>

      <ReviewsTable />
    </div>
  );
}
