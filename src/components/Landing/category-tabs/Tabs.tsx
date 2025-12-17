// components/category-tabs/Tabs.tsx
interface TabsProps {
  items: { id: number; title: string }[]
  activeId: string
  onChange: (id: string) => void
}

export function Tabs({ items, activeId, onChange }: TabsProps) {
  return (
    <div className="flex flex-wrap justify-center gap-4 border-b border-[#F2F2F2]">
      {items.map(item => {
        const active = activeId === item.id.toString()

        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id.toString())}
            className={`
              pb-3 text-sm sm:text-base font-medium transition
              ${active
                ? "text-primary border-b-2 border-primary"
                : "text-secondary-foreground hover:text-primary"}
            `}
          >
            {item.title}
          </button>
        )
      })}
    </div>
  )
}
