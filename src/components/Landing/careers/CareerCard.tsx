import React from 'react'
import { Calendar, Briefcase, MapPin, User } from 'lucide-react' // Optional: Install lucide-react for icons
import { useRouter } from '@/i18n/routing'

export default function CareerCard({ job }: { job: any }) {
  const router = useRouter();
  return (
    <div className="group bg-white border border-slate-200 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:border-blue-500/50">
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-blue-600 uppercase bg-blue-50 rounded-full mb-3">
            {job.level_name}
          </span>
          <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
            {job.position_title}
          </h3>
          <p className="text-slate-500 font-medium">{job.company_name}</p>
        </div>
        <div className="text-right">
          <span className="text-sm font-medium text-secondary bg-secondary/5 px-3 py-1 rounded-lg border border-green-100">
            {job.job_type_name}
          </span>
        </div>
      </div>

      {/* Description Snippet */}
      <div 
        className="text-slate-600 text-sm line-clamp-3 mb-6 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: job.description }}
      />

      <div className="flex items-center justify-between pt-6 border-t border-slate-100">
        <div className="flex gap-4 text-slate-500 text-sm">
          <span className="flex items-center gap-1">
            <User size={16} />
            {job.open_positions} Position{job.open_positions > 1 ? 's' : ''}
          </span>
        </div>
        
        <button  onClick={() => router.push(`/careers/${job.id}`)}
        className="bg-primary2 text-white px-5 py-2 rounded-xl font-medium transition-transform hover:scale-105 active:scale-95">
          Learn More
        </button>
      </div>
    </div>
  )
}