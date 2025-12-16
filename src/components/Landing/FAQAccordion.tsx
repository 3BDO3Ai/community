'use client'


import {
Accordion,
AccordionContent,
AccordionItem,
AccordionTrigger,
} from '@/components/ui/accordion'


interface FAQItem {
question: string
answer: string
}


interface FAQAccordionProps {
items: FAQItem[]
}


export default function FAQAccordion({ items }: FAQAccordionProps) {
return (
<Accordion
type="single"
collapsible
className="w-full grid grid-cols-1 md:grid-cols-2 gap-6"
>
{items.map((item, index) => (
<AccordionItem
key={index}
value={`item-${index}`}
className="bg-white rounded-xl border shadow-sm px-4"
>
<AccordionTrigger className="text-right text-lg font-semibold hover:no-underline">
{item.question}
</AccordionTrigger>
<AccordionContent className="text-muted-foreground leading-relaxed">
{item.answer}
</AccordionContent>
</AccordionItem>
))}
</Accordion>
)
}