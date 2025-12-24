import { Benefits } from '@/types/About'

interface Props {
  item: Benefits
}

export default function BenefitCard({ item }: Props) {
  return (
    <div className="bg-white shadow-sm py-7 px-10 rounded-[40px] flex flex-col gap-4">
      
      <span className="text-right text-[40px] font-bold text-secondary">
        {item.id}
      </span>

      <h3 className="text-[27px] font-semibold text-primary">
        {item.title}
      </h3>

      <p className="text-[15px] text-gray-600">
        {item.description}
      </p>
    </div>
  )
}
