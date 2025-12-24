export default function Stepper({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-4">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
            ${i <= current ? 'bg-primary text-white' : 'border border-primary text-primary'}
            `}
          >
            {i + 1}
          </div>
          {i < total - 1 && <div className="w-16 h-0.5 bg-primary" />}
        </div>
      ))}
    </div>
  )
}
