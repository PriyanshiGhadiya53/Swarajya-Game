import { Globe } from 'lucide-react';
import { LANGUAGES } from '../i18n/translations.js';

export default function LanguageSelector({ lang, onChange, compact = false }) {
  return (
    <div
      className={`inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#C69A62]/35 bg-[#101C2C]/92 p-1 backdrop-blur-md ${
        compact ? 'text-xs' : 'text-xs sm:text-sm'
      }`}
      role="group"
      aria-label="Language Selector"
    >
      <Globe className={`ml-1 text-[#55C8E8] shrink-0 ${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
      {LANGUAGES.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => onChange(item.code)}
            className={`rounded-lg font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap min-h-[32px] ${
              compact ? 'px-2 py-1' : 'px-2.5 py-1.5 sm:px-3'
            } ${
              active
                ? 'bg-[#F29B38] text-[#101C2C] shadow-md shadow-black/40'
                : 'text-[#E8D8B8]/85 hover:text-[#E8D8B8] hover:bg-[#253F3B]/70'
            }`}
          >
            {item.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
