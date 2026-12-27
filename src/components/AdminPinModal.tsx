import { X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';

interface AdminPinModalProps {
  open: boolean;
  onClose: () => void;
  onUnlock: () => void;
}

const ADMIN_PASSCODE = '2222';

export function AdminPinModal({ open, onClose, onUnlock }: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setPin('');
      setError(false);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === ADMIN_PASSCODE) {
      setError(false);
      setPin('');
      onUnlock();
    } else {
      setError(true);
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="w-full max-w-xs bg-[#FAF8F4] dark:bg-[#1C1916] border border-[#E5DDD0] dark:border-[#2E2924] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
            الرمز
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1 text-[#6B6054] hover:text-[#1E1915] dark:hover:text-[#F2ECE3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            ref={inputRef}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              if (error) setError(false);
            }}
            placeholder="••••"
            dir="ltr"
            className="w-full text-center tracking-[0.5em] font-mono-tabular text-2xl px-4 py-3 border border-[#D2C7B5] dark:border-[#3A332C] bg-white dark:bg-[#141210] text-[#1E1915] dark:text-[#F2ECE3] focus:outline-none focus:border-[#1B4D3E] dark:focus:border-[#7FBFA7]"
          />

          {error && (
            <p className="text-xs text-center text-[#8F5A2B] dark:text-[#D9A773]">
              الرمز غير صحيح
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 text-sm font-medium bg-[#1B4D3E] text-white hover:bg-[#11352A] transition-colors cursor-pointer"
          >
            دخول
          </button>
        </form>
      </div>
    </div>
  );
}
