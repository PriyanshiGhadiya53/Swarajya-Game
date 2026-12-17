const EMBER_SEEDS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 5.7 + 3) % 96}%`,
  size: `${3 + (i % 4) * 1.5}px`,
  duration: `${7 + (i % 5) * 2.2}s`,
  delay: `${(i % 6) * -1.4}s`,
  isSpecialSpark: i % 4 === 0,
}));

export default function EmberBackground({ reducedMotion = false }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Deep Royal Navy + Emerald Valley Atmospheric Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 16%, rgba(37, 63, 59, 0.42) 0%, rgba(16, 28, 44, 0.94) 55%, #09111C 100%)',
        }}
      />

      {/* Stylized Sandstone Raigad Fort & Sahyadri Landscape Silhouette */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-[38vh] min-h-[220px] opacity-55"
      >
        <defs>
          <linearGradient id="fortSandstone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C69A62" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#101C2C" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="valleyGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#253F3B" />
            <stop offset="100%" stopColor="#101C2C" />
          </linearGradient>
        </defs>
        {/* Sahyadri mountain ridges (#253F3B) */}
        <path
          d="M0,420 L0,270 L180,150 L360,255 L560,120 L740,235 L950,115 L1180,240 L1320,175 L1440,250 L1440,420 Z"
          fill="url(#valleyGreen)"
        />
        {/* Sandstone Raigad Fort Ramparts (#C69A62) */}
        <path
          d="M360,420 L360,230 L420,230 L420,205 L455,205 L455,230 L500,230 L500,255 L540,255 L540,235 L580,235 L580,255 L620,255 L620,235 L660,235 L660,255 L780,255 L780,235 L820,235 L820,255 L860,255 L860,235 L900,235 L900,255 L940,255 L940,230 L985,230 L985,205 L1020,205 L1020,230 L1080,230 L1080,420 Z"
          fill="url(#fortSandstone)"
        />
        {/* Saffron Bhagwa Dhwaj (#F29B38) */}
        <rect x="435" y="135" width="4" height="72" fill="#C69A62" />
        <path d="M439,137 L502,150 L482,160 L498,172 L439,169 Z" fill="#F29B38" opacity="0.92" />
      </svg>

      {/* Balanced Saffron (#F29B38) & Celestial (#55C8E8) Rising Sparks */}
      {!reducedMotion &&
        EMBER_SEEDS.map((ember) => (
          <span
            key={ember.id}
            className="absolute -bottom-6 rounded-full blur-[0.4px]"
            style={{
              left: ember.left,
              width: ember.size,
              height: ember.size,
              background: ember.isSpecialSpark
                ? 'linear-gradient(to top, #55C8E8, #E8D8B8)'
                : 'linear-gradient(to top, #F29B38, #E8D8B8)',
              animation: `emberRise ${ember.duration} linear ${ember.delay} infinite`,
            }}
          />
        ))}
    </div>
  );
}
