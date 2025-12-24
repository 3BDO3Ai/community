import { forwardRef } from 'react'

const Input = forwardRef<HTMLInputElement, any>(
  ({ label, ...props }, ref) => (
    <div className="flex flex-col gap-1 mb-3">
      <label className="text-sm text-gray-600">{label}</label>
      <input
        ref={ref}
        {...props}
        className="border-b border-gray-300 focus:border-orange-500 outline-none py-2"
      />
    </div>
  )
)

export default Input
