"use client"
import { useParams } from 'next/navigation'
import React from 'react'

export default function page() {
    const { courseId, id } = useParams()
  return (
    <div>
      lesson page {courseId} - {id}
    </div>
  )
}
