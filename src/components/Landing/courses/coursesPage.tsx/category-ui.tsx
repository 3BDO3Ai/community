// category-ui.tsx
import React from "react"
import {
  Zap,
  Settings,
  Building2,
  HardHat,
  PencilRuler,
  ShieldCheck,
} from "lucide-react"

/** ===== CATEGORY ICONS ===== */
export const CATEGORY_UI: Record<
  string,
  { icon: React.ReactNode }
> = {
  Electrical: {
    icon: <Zap className="w-4 h-4" />,
  },
  Mechanical: {
    icon: <Settings className="w-4 h-4" />,
  },
  Architectural: {
    icon: <Building2 className="w-4 h-4" />,
  },
  Construction: {
    icon: <HardHat className="w-4 h-4" />,
  },
}

/** ===== SUBCATEGORY ICONS ===== */
export const SUBCATEGORY_UI: Record<
  string,
  { label: string; icon: React.ReactNode }
> = {
  Design: {
    label: "Design",
    icon: <PencilRuler className="w-4 h-4" />,
  },
  Supervision: {
    label: "Supervision",
    icon: <ShieldCheck className="w-4 h-4" />,
  },
}
