import React, { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch } from "@/app/store";
import { useAuth } from "@/hooks/useAuth";
import { setUser } from "@/features/auth/slice/authSlice";
import { changeDemoPassword, updateDemoProfile } from "@/mocks/data/mockUsers";

const inputClass =
  "w-full px-3.5 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]";

const lockedClass =
  "w-full px-3.5 py-2.5 text-sm bg-[#130538] border border-[#362168] rounded-xl text-slate-400 cursor-not-allowed";

function unlockOnFocus(event: React.FocusEvent<HTMLInputElement>) {
  event.currentTarget.readOnly = false;
}

function roleLabel(role?: string): string {
  if (!role) return "";
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function readAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Use a JPG or PNG."));
      return;
    }
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read that image."));
        return;
      }
      const scale = Math.max(size / image.width, size / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image."));
    };
    image.src = url;
  });
}

export const ProfileSettingsPage: React.FC = () => {
  const { user, authMode } = useAuth();
  const dispatch = useAppDispatch();
  const fileRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [profile, setprofile] = useState(user?.profile);
  const [profileError, setProfileError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const initials = (fullName || user?.fullName || "HC")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const profileDirty = fullName.trim() !== (user?.fullName ?? "") || profile !== user?.profile;

  const onPickPhoto = async (file?: File) => {
    if (!file) return;
    try {
      const next = await readAvatar(file);
      setprofile(next);
      setProfileError("");
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Could not read that image.");
    }
  };

  const saveProfile = () => {
    if (!user) return;
    const name = fullName.trim();
    if (name.length < 2) {
      setProfileError("Name needs at least 2 characters.");
      return;
    }
    if (authMode !== "demo") {
      toast.info("Profile editing API endpoint is not integrated yet.");
      return;
    }
    const updated = updateDemoProfile(user.email, { fullName: name, profile });
    dispatch(setUser(updated));
    setProfileError("");
    toast.success("Profile updated.");
  };

  const savePassword = () => {
    if (!user) return;
    if (authMode !== "demo") {
      toast.info("Password change API endpoint is not integrated yet.");
      return;
    }
    if (!currentPassword || !nextPassword || !confirmPassword) {
      setPasswordError("Fill in the current password and the new one.");
      return;
    }
    if (nextPassword.length < 8) {
      setPasswordError("New password needs at least 8 characters.");
      return;
    }
    if (nextPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    if (nextPassword === currentPassword) {
      setPasswordError("Choose a password that is different from the current one.");
      return;
    }
    try {
      changeDemoPassword(user.email, currentPassword, nextPassword);
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Could not update the password.");
      return;
    }
    setCurrentPassword("");
    setNextPassword("");
    setConfirmPassword("");
    setPasswordError("");
    toast.success("Password updated.");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Profile</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Name and photo are yours to update. Email and role are assigned, so this account cannot
          change them.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-lg space-y-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative w-16 h-16 rounded-full overflow-hidden border border-[#362168] cursor-pointer group shrink-0"
              aria-label="Change photo"
            >
              {profile ? (
                <img src={profile} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="flex w-full h-full items-center justify-center bg-[#2A1A50] text-sm font-bold text-[#6DF8FB]">
                  {initials}
                </span>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-[#130538]/50 opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white" />
              </span>
            </button>
            <div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-sm font-bold text-[#6DF8FB] hover:underline cursor-pointer"
              >
                Change photo
              </button>
              <p className="mt-1 text-[11px] text-slate-400">JPG or PNG. Shown in the header.</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                void onPickPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Name</span>
            <input
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                setProfileError("");
              }}
              className={inputClass}
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Email</span>
            <input value={user?.email ?? ""} disabled className={lockedClass} />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Role</span>
            <input value={roleLabel(user?.role)} disabled className={lockedClass} />
          </label>

          {profileError && <p className="text-xs text-rose-300">{profileError}</p>}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={saveProfile}
              disabled={!profileDirty}
              className="px-5 py-2.5 rounded-full text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 disabled:opacity-40 cursor-pointer"
            >
              Save profile
            </button>
          </div>
        </section>

        <form
          autoComplete="off"
          onSubmit={(event) => event.preventDefault()}
          className="rounded-2xl bg-[#1F1142] border border-[#362168] p-6 shadow-lg space-y-4"
        >
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white">Password</h2>
            <p className="text-xs text-slate-400">
              Leave this alone if the current password is fine.
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Current password</span>
            <input
              type="password"
              name="hugcall-current-secret"
              value={currentPassword}
              autoComplete="off"
              readOnly
              onFocus={unlockOnFocus}
              onChange={(event) => {
                setCurrentPassword(event.target.value);
                setPasswordError("");
              }}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">New password</span>
            <input
              type="password"
              name="hugcall-next-secret"
              value={nextPassword}
              autoComplete="off"
              readOnly
              onFocus={unlockOnFocus}
              onChange={(event) => {
                setNextPassword(event.target.value);
                setPasswordError("");
              }}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-300">Confirm new password</span>
            <input
              type="password"
              name="hugcall-confirm-secret"
              value={confirmPassword}
              autoComplete="off"
              readOnly
              onFocus={unlockOnFocus}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setPasswordError("");
              }}
              className={inputClass}
            />
          </label>

          {passwordError && <p className="text-xs text-rose-300">{passwordError}</p>}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={savePassword}
              disabled={!currentPassword && !nextPassword && !confirmPassword}
              className="px-5 py-2.5 rounded-full text-sm font-bold text-[#130538] bg-[#6DF8FB] hover:bg-[#6DF8FB]/90 disabled:opacity-40 cursor-pointer"
            >
              Update password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;
