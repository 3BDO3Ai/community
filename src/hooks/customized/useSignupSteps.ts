import { useState } from 'react'

export const useSignupSteps = (totalSteps: number) => {
  const [step, setStep] = useState(0)

  return {
    step,
    isLast: step === totalSteps - 1,
    next: () => setStep((s) => Math.min(s + 1, totalSteps - 1)),
    prev: () => setStep((s) => Math.max(s - 1, 0)),
  }
}
