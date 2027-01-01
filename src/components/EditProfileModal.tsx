import React, { useRef, useState } from 'react';
import { m } from 'framer-motion';
import { X, Camera, Check, Trash2 } from 'lucide-react';
import {
  MASCOT_AVATAR_MAP,
  useNeuroStore,
  type MascotAvatarId,
} from '../store/useNeuroStore';
import { useT } from '../data/i18n';
import { soundEngine } from '../utils/soundEngine';

interface EditProfileModalProps {
  onClose: () => void;
  onSaved: (msg: string) => void;
}

const AVATAR_IDS: MascotAvatarId[] = [
  'cheer',
  'splash',
  'welcome',
  'binoculars',
  'celebrate',
  'think',
];

const BG_SWATCHES = [
  '#EFEBF9',
  '#FEF0D4',
  '#DBEAFE',
  '#DCFCE7',
  '#FCE7F3',
  '#E0E7FF',
];

/**
 * Center-crops and resizes an uploaded photo to 220x220 JPEG so it persists
 * smoothly inside localStorage without bloating storage quota.
 */
function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 220;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  onClose,
  onSaved,
}) => {
  const t = useT();
  const {
    displayName,
    username,
    bio,
    avatarId,
    avatarBg,
    customAvatarDataUrl,
    updateProfile,
  } = useNeuroStore();

  const [draftName, setDraftName] = useState(displayName);
  const [draftUsername, setDraftUsername] = useState(username);
  const [draftBio, setDraftBio] = useState(bio);
  const [draftAvatarId, setDraftAvatarId] = useState<MascotAvatarId>(avatarId);
  const [draftBg, setDraftBg] = useState(avatarBg);
  const [draftPhoto, setDraftPhoto] = useState<string | null>(customAvatarDataUrl);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      soundEngine.unlock();
      soundEngine.playTick(0.55);
      setDraftPhoto(dataUrl);
    } catch {
      // Ignore invalid image files
    }
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.unlock();
    soundEngine.playCorrect();
    updateProfile({
      displayName: draftName.trim(),
      username: draftUsername.trim() || 'neuro_learner',
      bio: draftBio.trim(),
      avatarId: draftAvatarId,
      avatarBg: draftBg,
      customAvatarDataUrl: draftPhoto,
    });
    onSaved(t.profileSavedToast);
    onClose();
  };

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-end justify-center bg-[#131B4F]/50 backdrop-blur-[5px]"
      onClick={onClose}
    >
      <m.form
        onSubmit={handleSave}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="neuro-canvas relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[32px] border-t border-white/95 shadow-[0_-20px_50px_-10px_rgba(19,27,79,0.38)]"
        style={{
          paddingBottom: 'calc(var(--safe-bottom) + 20px)',
        }}
      >
        {/* Header */}
        <div className="px-5 pt-3.5 pb-2">
          <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-[#D5CEF0]" />
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[28px] leading-none font-extrabold text-[#1E2A78]">
              {t.editProfileTitle}
            </h2>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTick(0.35);
                onClose();
              }}
              aria-label="Close edit profile"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#ECE6F8] text-[#515A87] active:scale-90"
            >
              <X className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-2">
          {/* Live Avatar Preview + Upload Photo */}
          <div className="flex flex-col items-center">
            <div
              className="relative flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-[26px] border-2 border-white shadow-[0_12px_24px_-8px_rgba(30,42,120,0.22)]"
              style={{ backgroundColor: draftBg }}
            >
              {draftPhoto ? (
                <img
                  src={draftPhoto}
                  alt="Custom avatar preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={MASCOT_AVATAR_MAP[draftAvatarId]}
                  alt="Mascot avatar preview"
                  className="h-[88%] w-[88%] object-contain"
                />
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTick(0.45);
                  fileInputRef.current?.click();
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1E2A78] px-3.5 py-1.5 text-[12px] font-bold text-white shadow-sm active:scale-95"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{t.uploadPhotoBtn}</span>
              </button>

              {draftPhoto && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick(0.35);
                    setDraftPhoto(null);
                  }}
                  className="flex cursor-pointer items-center gap-1 rounded-full bg-[#FFE4E6] px-3 py-1.5 text-[12px] font-bold text-[#BE123C] active:scale-95"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.removePhotoBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Mascot Avatar Picker Grid */}
          <div className="mt-4">
            <div className="mb-2 text-[11.5px] font-extrabold tracking-wide text-[#666E96] uppercase">
              {t.orPickMascot}
            </div>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_IDS.map((id) => {
                const selected = !draftPhoto && draftAvatarId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playTick(0.5);
                      setDraftPhoto(null);
                      setDraftAvatarId(id);
                    }}
                    className={`relative flex aspect-square cursor-pointer items-center justify-center rounded-2xl p-1 transition-all active:scale-90 ${
                      selected
                        ? 'border-2 border-[#1E2A78] bg-white shadow-sm'
                        : 'border border-white/80 bg-[#F4F0FC]'
                    }`}
                  >
                    <img
                      src={MASCOT_AVATAR_MAP[id]}
                      alt={id}
                      className="h-full w-full object-contain"
                      draggable={false}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar Backdrop Swatches */}
          {!draftPhoto && (
            <div className="mt-3.5">
              <div className="mb-2 text-[11.5px] font-extrabold tracking-wide text-[#666E96] uppercase">
                {t.avatarBgLabel}
              </div>
              <div className="flex items-center gap-2.5">
                {BG_SWATCHES.map((hex) => {
                  const active = draftBg === hex;
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        soundEngine.playTick(0.45);
                        setDraftBg(hex);
                      }}
                      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-transform active:scale-90 ${
                        active ? 'border-[#1E2A78] scale-105' : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: hex }}
                    >
                      {active && <Check className="h-3.5 w-3.5 stroke-[3] text-[#1E2A78]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Profile Text Fields: Name, @Username, Bio */}
          <div className="mt-4 flex flex-col gap-3">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-extrabold tracking-wide text-[#5C648D] uppercase">
                {t.displayNameLabel}
              </span>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={24}
                placeholder={t.displayNamePlaceholder}
                className="w-full rounded-2xl border border-[#D8D0F4] bg-white/95 px-3.5 py-2.5 text-[14px] font-bold text-[#1A1F3C] outline-none focus:border-[#1E2A78] focus:ring-2 focus:ring-[#1E2A78]/15"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-[11.5px] font-extrabold tracking-wide text-[#5C648D] uppercase">
                {t.usernameLabel}
              </span>
              <div className="flex items-center rounded-2xl border border-[#D8D0F4] bg-white/95 px-3.5 py-2.5 focus-within:border-[#1E2A78] focus-within:ring-2 focus-within:ring-[#1E2A78]/15">
                <span className="mr-1 text-[14px] font-extrabold text-[#7D85AD]">@</span>
                <input
                  type="text"
                  value={draftUsername}
                  onChange={(e) => setDraftUsername(e.target.value)}
                  maxLength={20}
                  placeholder="neuro_learner"
                  className="w-full bg-transparent text-[14px] font-bold text-[#1A1F3C] outline-none"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-[11.5px] font-extrabold tracking-wide text-[#5C648D] uppercase">
                {t.bioLabel}
              </span>
              <textarea
                rows={2}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                maxLength={80}
                placeholder={t.bioPlaceholder}
                className="w-full resize-none rounded-2xl border border-[#D8D0F4] bg-white/95 px-3.5 py-2.5 text-[13.5px] font-semibold text-[#1A1F3C] outline-none focus:border-[#1E2A78] focus:ring-2 focus:ring-[#1E2A78]/15"
              />
            </label>
          </div>
        </div>

        {/* Sticky Save CTA */}
        <div className="px-5 pt-3">
          <button
            type="submit"
            className="btn-tactile-indigo flex h-[50px] w-full cursor-pointer items-center justify-center rounded-full text-[15px] font-extrabold text-white"
          >
            {t.saveProfileBtn}
          </button>
        </div>
      </m.form>
    </m.div>
  );
};
