"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import { Camera, Eye, EyeOff } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  useStudentProfile,
  useUpdateStudentProfile,
  useUpdateStudentProfileWithImages,
  useChangePassword,
  useUpdateSettings,
} from "@/hooks/student/useStudentDashboard";
import type { StudentProfile } from "@/types/student/dashboard.types";

export default function SettingsView() {
  const { data: profile, isLoading } = useStudentProfile();

  if (isLoading) {
    return <SettingsSkeleton />;
  }

  return (
    <div className="space-y-10">
      <AccountSettings profile={profile} />
      <ChangePasswordForm />
    </div>
  );
}

function AccountSettings({ profile }: { profile: StudentProfile | undefined }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updateProfile = useUpdateStudentProfile();
  const updateWithImages = useUpdateStudentProfileWithImages();
  const updateSettings = useUpdateSettings();

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [username, setUsername] = useState(profile?.username ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [headline, setHeadline] = useState(profile?.headline ?? "");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setUsername(profile?.username ?? "");
    setEmail(profile?.email ?? "");
    setHeadline(profile?.headline ?? "");
  }, [profile]);

  const handleAvatarChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setAvatarFile(file);
      setPreviewAvatar(URL.createObjectURL(file));
    },
    []
  );

  const handleSave = async () => {
    if (!profile) return;

    const profileChanged =
      fullName !== (profile.full_name ?? "") ||
      headline !== (profile.headline ?? "") ||
      avatarFile !== null;

    const settingsChanged =
      username !== (profile.username ?? "") || email !== (profile.email ?? "");

    if (!profileChanged && !settingsChanged) {
      toast.info("No changes to save");
      return;
    }

    if (settingsChanged && !passwordConfirmation.trim()) {
      toast.error("Current password is required to update username or email");
      return;
    }

    try {
      if (profileChanged) {
        if (avatarFile) {
          const formData = new FormData();
          formData.append("full_name", fullName);
          formData.append("headline", headline);
          formData.append("avatar", avatarFile);
          await updateWithImages.mutateAsync(formData);
          setAvatarFile(null);
        } else {
          await updateProfile.mutateAsync({
            full_name: fullName,
            headline,
          });
        }
      }

      if (settingsChanged) {
        await updateSettings.mutateAsync({
          username: username !== profile.username ? username : undefined,
          email: email !== profile.email ? email : undefined,
          password_confirmation: passwordConfirmation,
        });
        setPasswordConfirmation("");
      }
    } catch {
      return;
    }
  };

  const isSaving =
    updateProfile.isPending ||
    updateWithImages.isPending ||
    updateSettings.isPending;

  return (
    <div>
      <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5] mb-6">
        Account settings
      </h2>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="shrink-0">
          <div className="relative w-[200px] h-[240px] rounded-xl overflow-hidden bg-[#f5f7fa] group">
            <Image
              src={
                previewAvatar ||
                profile?.avatar ||
                "/images/icons/default-avatar.png"
              }
              alt="Profile"
              fill
              className="object-cover"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-x-0 bottom-0 h-12 bg-black/50 flex items-center justify-center gap-2 text-white font-montserrat text-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Camera className="size-4" />
              Upload Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <p className="font-montserrat text-xs text-[#999] mt-2 max-w-[200px]">
            Image size should be under 1MB and image ratio needs to be 1:1
          </p>
        </div>

        <div className="flex-1 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="font-montserrat font-semibold text-sm text-[#0d0d0d] mb-1.5 block">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-[#e6e6e6] font-montserrat text-base text-[#0d0d0d] bg-white focus:outline-none focus:border-[#ff7f24] transition-colors"
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="font-montserrat font-semibold text-sm text-[#0d0d0d] mb-1.5 block">
                User Name
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-[#e6e6e6] font-montserrat text-base text-[#0d0d0d] bg-white focus:outline-none focus:border-[#ff7f24] transition-colors"
                placeholder="Username"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="font-montserrat font-semibold text-sm text-[#0d0d0d] mb-1.5 block">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-[#e6e6e6] font-montserrat text-base text-[#0d0d0d] bg-white focus:outline-none focus:border-[#ff7f24] transition-colors"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label className="font-montserrat font-semibold text-sm text-[#0d0d0d] mb-1.5 block">
                Title
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-[#e6e6e6] font-montserrat text-base text-[#0d0d0d] bg-white focus:outline-none focus:border-[#ff7f24] transition-colors"
                placeholder="e.g. Sr. Product Designer"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="font-montserrat font-semibold text-sm text-[#0d0d0d] mb-1.5 block">
                Current Password (for username/email changes)
              </label>
              <input
                type="password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-[#e6e6e6] font-montserrat text-base text-[#0d0d0d] bg-white focus:outline-none focus:border-[#ff7f24] transition-colors"
                placeholder="Enter current password"
              />
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#ff7f24] text-white font-montserrat font-semibold text-base px-8 h-12 rounded-lg hover:bg-[#e66d15] disabled:opacity-50 transition-colors"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChangePasswordForm() {
  const changePassword = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = () => {
    if (newPassword !== confirmPassword) {
      return;
    }
    changePassword.mutate({
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: confirmPassword,
    });
  };

  return (
    <div>
      <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5] mb-6">
        Change Password
      </h2>

      <div className="max-w-md space-y-5">
        <PasswordField
          label="Current Password"
          value={currentPassword}
          onChange={setCurrentPassword}
          show={showCurrent}
          onToggle={() => setShowCurrent(!showCurrent)}
        />
        <PasswordField
          label="New Password"
          value={newPassword}
          onChange={setNewPassword}
          show={showNew}
          onToggle={() => setShowNew(!showNew)}
        />
        <PasswordField
          label="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          show={showConfirm}
          onToggle={() => setShowConfirm(!showConfirm)}
        />

        <button
          onClick={handleSubmit}
          disabled={
            changePassword.isPending ||
            !currentPassword ||
            !newPassword ||
            newPassword !== confirmPassword
          }
          className="bg-[#ff7f24] text-white font-montserrat font-semibold text-base px-8 h-12 rounded-lg hover:bg-[#e66d15] disabled:opacity-50 transition-colors"
        >
          {changePassword.isPending ? "Changing..." : "Save Password"}
        </button>
      </div>
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  onToggle,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <label className="font-montserrat font-semibold text-sm text-[#0d0d0d] mb-1.5 block">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-12 px-4 pr-12 rounded-lg border border-[#e6e6e6] font-montserrat text-base text-[#0d0d0d] bg-white focus:outline-none focus:border-[#ff7f24] transition-colors"
          placeholder="Password"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#666]"
        >
          {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-10">
      <div>
        <Skeleton className="h-10 w-56 mb-6" />
        <div className="flex gap-8">
          <Skeleton className="w-[200px] h-[240px] rounded-xl" />
          <div className="flex-1 space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <Skeleton className="h-12 rounded-lg" />
              <Skeleton className="h-12 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-5">
              <Skeleton className="h-12 rounded-lg" />
              <Skeleton className="h-12 rounded-lg" />
            </div>
            <Skeleton className="h-12 w-24 rounded-lg" />
          </div>
        </div>
      </div>
      <div>
        <Skeleton className="h-10 w-56 mb-6" />
        <div className="max-w-md space-y-5">
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 rounded-lg" />
          <Skeleton className="h-12 w-36 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
