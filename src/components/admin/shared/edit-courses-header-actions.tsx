"use client"

import * as React from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { ChevronDown, Save, CheckCircle } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/Spinner"

export default function EditCoursesHeaderActions({
  onSave,
  isSaving
}: {
  onSave: () => void
  isSaving?: boolean
}) {
  const t = useTranslations("adminInstructorShell.courses-page")
  const [showPublishDialog, setShowPublishDialog] = React.useState(false)

  const exportPdf = () => console.log("Export PDF")
  const exportCsv = () => console.log("Export CSV")

  const handlePublish = () => {
    onSave()
    setShowPublishDialog(true)
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
      {/* <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between gap-2 sm:w-auto sm:justify-center border-base-gray bg-white"
          >
            <span className="truncate">{t("select-articulation-maps")}</span>
            <ChevronDown className="h-4 w-4 shrink-0" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="min-w-[12rem]">
          <DropdownMenuItem onClick={exportPdf}>
            {t("export-pdf")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={exportCsv}>
            {t("export-csv")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu> */}

      <Button
        className="w-full flex justify-center items-center gap-2 bg-secondary hover:bg-secondary-alt sm:w-auto"
        onClick={handlePublish}
        disabled={isSaving}
        type="submit"
      >
        {isSaving && <Spinner />}
        <Save className="h-4 w-4" /> {t("publish")}
      </Button>

      <Dialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="rounded-full bg-green-100 p-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl">
              {t("publish-success")}
            </DialogTitle>
            <DialogDescription className="text-center pt-2">
              {t("publish-confirmation")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center mt-4">
            <Button
              onClick={() => setShowPublishDialog(false)}
              className="bg-secondary hover:bg-secondary-alt"
            >
              {t("continue")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
