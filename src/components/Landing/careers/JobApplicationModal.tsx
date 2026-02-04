'use client';
import React, { useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react'; // Standard close icon

const JobApplicationModal = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const t = useTranslations('common');
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const { handleSubmit, register, formState: { errors }, control } = useForm<any>();

  const onSubmit: SubmitHandler<any> = (data) => {
    if (!resumeFile) {
      toast.error("Please upload a resume");
      return;
    }
    
   console.log("Submitting application for job ID:", id);

    const formData = new FormData();
    formData.append('full_name', data.full_name);
    formData.append('email', data.email);
    formData.append('pronouns', data.pronouns || '');
    formData.append('interest_note', data.interest_note);
    formData.append('resume', resumeFile);
    formData.append('job_id', id);
    
    // TODO: Submit formData to API
    toast.success("Application submitted successfully");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative">
        
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 px-8 py-6 flex justify-between items-center z-10">
          <h2 className="text-2xl font-bold text-slate-900">{t('submitApp')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={24} className="text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">
          
          {/* Resume Upload Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <label className="text-lg font-medium text-slate-700">
              {t('Resume')} <span className="text-red-500">*</span>
            </label>
            <div className="md:col-span-2">
              <label htmlFor="resume-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer hover:bg-slate-50 hover:border-blue-400 transition-all">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <p className="text-sm text-slate-600 font-semibold">
                    {resumeFile ? resumeFile.name : t('attachResume')}
                  </p>
                </div>
                <input 
                  id="resume-upload" 
                  type="file" 
                  className="hidden" 
                  onChange={(e) => e.target.files && setResumeFile(e.target.files[0])} 
                />
              </label>
              {/* {errors.resume && <p className="text-red-500 text-xs mt-1">{typeof errors.resume === 'string' ? errors.resume : errors.resume.message}</p>} */}
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Full Name */}
            <label className="text-lg font-medium text-slate-700">{t('Fullname')} *</label>
            <div className="md:col-span-2">
              <input 
                {...register('full_name', { required: true })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="John Doe"
              />
            </div>

            {/* Email */}
            <label className="text-lg font-medium text-slate-700">{t('Email')} *</label>
            <div className="md:col-span-2">
              <input 
                {...register('email', { required: true })}
                type="email"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            {/* Pronouns / Gender */}
            <label className="text-lg font-medium text-slate-700">{t('Pronouns')}</label>
            <div className="md:col-span-2">
              <select 
                {...register('pronouns')}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-all"
              >
                <option value="Male">{t('Male')}</option>
                <option value="Female">{t('Female')}</option>
              </select>
            </div>
          </div>

          {/* Note Area */}
          <div className="space-y-4">
            <label className="text-lg font-medium text-slate-700 block">
              {t('LeaveAnote')} <span className="text-red-500">*</span>
            </label>
            <textarea 
              {...register('interest_note', { required: true })}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-6">
            <button 
              type="button" 
              onClick={onClose}
              className="px-6 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-10 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all flex items-center gap-2"
            >
              { t('Submitapplication')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobApplicationModal;