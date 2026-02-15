"use client"

import { useState, useMemo } from "react"
import { useParams } from "next/navigation"
import { useCourseDetails } from "@/hooks/instructor/useCourseDetails"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Star, MessageSquare, BarChart3, FileText, PlayCircle, Users, Globe, Clock, Award, MoreHorizontal } from "lucide-react"
import Spinner from "@/components/ui/Spinner-1"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Image from "next/image"
import { formatDistance } from "date-fns"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts"

export default function CourseStatisticsPage() {
  const params = useParams()
  const courseId = params.courseId as string
  const [activeTab, setActiveTab] = useState("details")
  const [revenueFilter, setRevenueFilter] = useState("month")
  const [overviewFilter, setOverviewFilter] = useState("week")

  const { data, isLoading } = useCourseDetails(courseId)
  const course = data

  // Filter revenue data based on selected period
  const filteredRevenueData = useMemo(() => {
    if (!course?.sales_chart) return []
    const data = course.sales_chart
    
    switch (revenueFilter) {
      case "day":
        return data.slice(-1)
      case "week":
        return data.slice(-7)
      case "year":
        return data
      case "month":
      default:
        return data.slice(-30)
    }
  }, [course?.sales_chart, revenueFilter])

  // Filter overview data based on selected period
  const filteredOverviewData = useMemo(() => {
    if (!course?.weekly_engagement) return []
    const data = course.weekly_engagement
    
    switch (overviewFilter) {
      case "day":
        return data.slice(-1)
      case "week":
        return data.slice(-7)
      case "month":
        return data.slice(-30)
      case "year":
        return data
      default:
        return data.slice(-7)
    }
  }, [course?.weekly_engagement, overviewFilter])

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-muted-foreground">Course not found</p>
      </div>
    )
  }

  // Format dates
  const uploadDate = course.created_at
    ? new Date(course.created_at * 1000).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : "N/A"

  const updateDate = course.updated_at
    ? new Date(course.updated_at * 1000).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : "N/A"

  return (
    <div className="space-y-6 bg-[#F8F9FA] p-6">
      {/* Course Header */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex gap-6">
          {/* Course Thumbnail */}
          <div className="relative h-[264px] w-[264px] flex-shrink-0 overflow-hidden rounded-lg">
            {course.image ? (
              <Image
                src={course.image}
                alt={course.title}
                fill
                className="object-cover"
                sizes="264px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-200">
                <FileText className="h-16 w-16 text-gray-400" />
              </div>
            )}
          </div>

          {/* Course Content */}
          <div className="flex-1 space-y-4">
            {/* Upload and Update Dates */}
            <div className="flex gap-6 text-[13px] text-gray-500">
              <div>
                <span className="font-medium">Uploaded:</span> {uploadDate}
              </div>
              <div>
                <span className="font-medium">Last Updated:</span>{" "}
                {updateDate}
              </div>
            </div>

            {/* Title and Description */}
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-gray-900">
                {course.title}
              </h1>
              <p
                className="mt-2 text-[15px] leading-relaxed text-gray-600"
                dangerouslySetInnerHTML={{
                  __html: course.description?.replace(/<[^>]*>/g, "") || ""
                }}
              />
            </div>

            {/* Instructor and Rating */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={course.instructor?.avatar} />
                  <AvatarFallback className="bg-gray-200 text-gray-600">
                    {course.instructor?.full_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[13px] text-gray-500">Created by:</p>
                  <p className="text-[16px] font-semibold text-gray-900">
                    {course.instructor?.full_name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(course.average_rating || 0)
                          ? "fill-[#FFA726] text-[#FFA726]"
                          : "fill-gray-200 text-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-[20px] font-bold text-gray-900">
                    {course.average_rating?.toFixed(1) || "0.0"}
                  </span>
                  <span className="text-[13px] text-gray-500">
                    ({course.reviews_count?.toLocaleString()} Rating)
                  </span>
                </div>
              </div>
            </div>

            <div className="h-px bg-gray-200" />

            {/* Price and Revenue */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <div>
                  <p className="text-[24px] font-bold text-gray-900">
                    ${typeof course.price === "number" ? course.price.toFixed(2) : course.price}
                  </p>
                  <p className="text-[13px] text-gray-500">Course prices</p>
                </div>
                <div className="h-10 w-px bg-gray-200" />
                <div>
                  <p className="text-[24px] font-bold text-gray-900">
                    $
                    {(course.total_sales_amount || 0).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </p>
                  <p className="text-[13px] text-gray-500">
                    USD dollar revenue
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="bg-[#FF6B35] px-6 hover:bg-[#FF5722]">
                  Withdraw Money
                </Button>
                <Button variant="ghost" size="icon" className="h-10 w-10">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="h-[63px] w-full rounded-[16px] bg-white p-0">
          <TabsTrigger
            value="details"
            className="h-full w-[200px] rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 py-[20px] text-[16px] font-semibold text-[#999999] shadow-none transition-none hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:border-b-[#FF7F24] data-[state=active]:bg-transparent data-[state=active]:text-[#0D0D0D] data-[state=active]:shadow-none"
          >
            Course Details
          </TabsTrigger>
          <TabsTrigger
            value="reviews"
            className="h-full w-[200px] rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 py-[20px] text-[16px] font-semibold text-[#999999] shadow-none transition-none hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:border-b-[#FF7F24] data-[state=active]:bg-transparent data-[state=active]:text-[#0D0D0D] data-[state=active]:shadow-none"
          >
            Reviews ({course.reviews_count || 0})
          </TabsTrigger>
          <TabsTrigger
            value="students"
            className="h-full w-[200px] rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 py-[20px] text-[16px] font-semibold text-[#999999] shadow-none transition-none hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:border-b-[#FF7F24] data-[state=active]:bg-transparent data-[state=active]:text-[#0D0D0D] data-[state=active]:shadow-none"
          >
            Students ({course.students_count || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-6">
          {/* Fun Facts - Row 1 */}
          <div className="grid grid-cols-4 gap-4">
            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#E3F2FD]">
                <MessageSquare className="h-7 w-7 text-[#1976D2]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.comments_count?.toLocaleString() || "0"}
                </p>
                <p className="text-[13px] text-gray-500">Total Comments</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#E8F5E9]">
                <BarChart3 className="h-7 w-7 text-[#388E3C]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.level || "N/A"}
                </p>
                <p className="text-[13px] text-gray-500">Course level</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#FFF3E0]">
                <FileText className="h-7 w-7 text-[#F57C00]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.quizzes_count?.toLocaleString() || "0"}
                </p>
                <p className="text-[13px] text-gray-500">Quizzes</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#FFF9C4]">
                <Award className="h-7 w-7 text-[#F9A825]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.certified_students_count?.toLocaleString() || "0"}
                </p>
                <p className="text-[13px] text-gray-500">Certified students</p>
              </div>
            </div>
          </div>

          {/* Fun Facts - Row 2 */}
          <div className="grid grid-cols-4 gap-4">
            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#FCE4EC]">
                <PlayCircle className="h-7 w-7 text-[#C2185B]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.total_sales?.toLocaleString() || "0"}
                </p>
                <p className="text-[13px] text-gray-500">Total Sales</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#F3E5F5]">
                <Users className="h-7 w-7 text-[#7B1FA2]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.students_count?.toLocaleString() || "0"}
                </p>
                <p className="text-[13px] text-gray-500">Students enrolled</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#E0F2F1]">
                <Globe className="h-7 w-7 text-[#00796B]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.language?.toUpperCase() || "N/A"}
                </p>
                <p className="text-[13px] text-gray-500">Course Language</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-[#E1F5FE]">
                <Clock className="h-7 w-7 text-[#0277BD]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-gray-900">
                  {course.duration
                    ? `${Math.floor(course.duration / 3600)}:${Math.floor((course.duration % 3600) / 60)
                        .toString()
                        .padStart(2, "0")}:${(course.duration % 60).toString().padStart(2, "0")}`
                    : "0:00:00"}
                </p>
                <p className="text-[13px] text-gray-500">Hours</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Revenue Chart */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[18px] font-semibold text-gray-900">
                  Revenue
                </h3>
                <Select value={revenueFilter} onValueChange={setRevenueFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Day</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <ResponsiveContainer width="100%" height={327}>
                <AreaChart data={filteredRevenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF8A65" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF8A65" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 13, fill: "#6B7280" }}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 13, fill: "#6B7280" }}
                    axisLine={false}
                    tickFormatter={(value) => {
                      if (value >= 1000) return `$${value / 1000}k`
                      return `$${value}`
                    }}
                  />
                  <Tooltip
                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#FF8A65"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    name="Revenue"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Comments & Views Overview Chart */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h3 className="text-[18px] font-semibold text-gray-900">
                    Overview
                  </h3>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-[13px]">
                      <div className="h-2 w-2 rounded-full bg-[#FF8A65]" />
                      <span className="text-gray-600">Views</span>
                    </div>
                    <div className="flex items-center gap-2 text-[13px]">
                      <div className="h-2 w-2 rounded-full bg-[#5C6BC0]" />
                      <span className="text-gray-600">Comments</span>
                    </div>
                  </div>
                </div>
                <Select value={overviewFilter} onValueChange={setOverviewFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Day</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <ResponsiveContainer width="100%" height={327}>
                <BarChart data={filteredOverviewData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 13, fill: "#6B7280" }}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 13, fill: "#6B7280" }}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 13, fill: "#6B7280" }}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="views" fill="#FF8A65" radius={[4, 4, 0, 0]} name="Views" />
                  <Bar yAxisId="right" dataKey="comments" fill="#5C6BC0" radius={[4, 4, 0, 0]} name="Comments" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-[20px] font-semibold text-gray-900">
                Students Feedback
              </h3>
              <div className="flex gap-3">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search"
                    className="h-10 rounded-lg border border-gray-300 px-4 py-2 text-[14px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B35]"
                  />
                </div>
                <select className="rounded-lg border border-gray-300 px-4 py-2 text-[14px]">
                  <option>5 Stars Rating</option>
                  <option>4 Stars Rating</option>
                  <option>3 Stars Rating</option>
                  <option>All Ratings</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                {course.reviews?.map((review: any) => (
                  <div key={review.id} className="flex gap-4">
                    <Avatar className="h-10 w-10 flex-shrink-0">
                      <AvatarImage src={review.user?.avatar} />
                      <AvatarFallback className="bg-gray-200 text-gray-600">
                        {review.user?.full_name?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 text-[14px]">
                        <span className="font-medium text-gray-900">
                          {review.user?.full_name || "Anonymous"}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">
                          {review.created_at
                            ? formatDistance(
                                new Date(review.created_at * 1000),
                                new Date(),
                                { addSuffix: true }
                              )
                            : "N/A"}
                        </span>
                      </div>
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < parseInt(review.rates || "0")
                                ? "fill-[#FFA726] text-[#FFA726]"
                                : "fill-gray-200 text-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-[14px] leading-relaxed text-gray-600">
                        {review.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {(!course.reviews || course.reviews.length === 0) && (
                <p className="py-8 text-center text-gray-500">No reviews yet</p>
              )}

              {course.reviews && course.reviews.length > 0 && (
                <div className="flex justify-center pt-4">
                  <Button
                    variant="outline"
                    className="border-[#FF6B35] text-[#FF6B35] hover:bg-[#FF6B35] hover:text-white"
                  >
                    Load more
                  </Button>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-[20px] font-semibold text-gray-900">
                Enrolled Students
              </h3>
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 bg-gray-50 px-6 py-3 text-[13px] font-semibold text-gray-700">
                <div className="col-span-1">#</div>
                <div className="col-span-4">Student</div>
                <div className="col-span-3">Email</div>
                <div className="col-span-2">Enrolled Date</div>
                <div className="col-span-2 text-right">Amount Paid</div>
              </div>

              {/* Table Rows */}
              {course.students?.map((student: any, index: number) => (
                <div
                  key={student.id}
                  className="grid grid-cols-12 gap-4 border-t border-gray-100 px-6 py-3 text-[14px] text-gray-600 hover:bg-gray-50"
                >
                  <div className="col-span-1 text-gray-400">{index + 1}</div>
                  <div className="col-span-4 flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={student.avatar} />
                      <AvatarFallback className="bg-gray-200 text-xs text-gray-600">
                        {(student.full_name || student.email)?.[0]?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-gray-900">
                      {student.full_name || "N/A"}
                    </span>
                  </div>
                  <div className="col-span-3 truncate">{student.email}</div>
                  <div className="col-span-2">
                    {student.enrolled_at
                      ? new Date(student.enrolled_at * 1000).toLocaleDateString(
                          "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )
                      : "N/A"}
                  </div>
                  <div className="col-span-2 text-right font-medium text-gray-900">
                    ${parseFloat(student.amount_paid || "0").toLocaleString()}
                  </div>
                </div>
              ))}

              {(!course.students || course.students.length === 0) && (
                <div className="px-6 py-8 text-center text-gray-500">
                  No students enrolled yet
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
