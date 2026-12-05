import React from 'react';

/**
 * Custom original VillCraft Brand Logo SVG:
 * Two stylized artisan hands cradling a rural-development leaf inside a woven handicraft ring.
 * Variants: 'full' | 'compact' | 'footer' | 'dashboard' | 'loading'
 */
export function VillCraftLogo({ variant = 'full', className = '' }) {
  const isDarkBg = variant === 'footer' || variant === 'dashboard';
  const textColor = isDarkBg ? '#FAF6EE' : '#1F4D36';
  const subColor = isDarkBg ? '#EDE3D2' : '#8C381A';
  const size = variant === 'compact' ? 38 : variant === 'loading' ? 76 : 46;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={variant === 'loading' ? 'animate-pulse' : ''}
        aria-label="VillCraft Logo"
      >
        <circle cx="40" cy="40" r="37" fill={isDarkBg ? '#163827' : '#FAF6EE'} stroke="#C99738" strokeWidth="2.5" />
        {/* Woven circular handicraft pattern */}
        <circle cx="40" cy="40" r="31" stroke="#C85A32" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx="40" cy="40" r="25" stroke="#1F4D36" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.65" />
        {/* Two hands representing rural artisans */}
        <path
          d="M17 45 C22 57 33 60 39 55 C34 48 26 44 17 45 Z"
          fill="#C85A32"
        />
        <path
          d="M63 45 C58 57 47 60 41 55 C46 48 54 44 63 45 Z"
          fill="#C85A32"
        />
        {/* Leaf representing rural development */}
        <path
          d="M40 16 C49 25 49 38 40 46 C31 38 31 25 40 16 Z"
          fill={isDarkBg ? '#4ADE80' : '#1F4D36'}
        />
        <path d="M40 22 V45" stroke="#FAF6EE" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 31 L45 27 M40 36 L35 32" stroke="#FAF6EE" strokeWidth="1.5" strokeLinecap="round" />
        {/* Gold heritage dot */}
        <circle cx="40" cy="59" r="2.8" fill="#C99738" />
      </svg>

      {variant !== 'compact' && (
        <div className="leading-tight">
          <div
            className="font-display font-bold tracking-wider text-xl"
            style={{ color: textColor }}
          >
            VILLCRAFT
          </div>
          {variant !== 'loading' && (
            <div className="text-[11px] font-medium tracking-wide" style={{ color: subColor }}>
              Connecting Rural Artisans to the Digital World
            </div>
          )}
        </div>
      )}
      {variant === 'compact' && (
        <span className="font-display font-bold tracking-wider text-lg" style={{ color: textColor }}>
          VILLCRAFT
        </span>
      )}
    </div>
  );
}

/**
 * Custom original Monitoring Module Emblem:
 * "VILLCRAFT – RURAL CRAFT MONITORING"
 * Administrative shield, subtle district map grid, woven circular border, leaf & craft motif.
 * Strictly original VillCraft project emblem (not an official government seal).
 */
export function MonitoringEmblem({ size = 56, showLabel = true, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="VillCraft Rural Craft Monitoring Emblem"
      >
        {/* Outer navy & gold woven border */}
        <circle cx="50" cy="50" r="47" fill="#0F2744" stroke="#C99738" strokeWidth="3" />
        <circle cx="50" cy="50" r="41" stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="5 3" opacity="0.8" />
        <circle cx="50" cy="50" r="35" fill="#153459" stroke="#C99738" strokeWidth="1.2" />

        {/* Administrative shield */}
        <path
          d="M31 30 L50 23 L69 30 V50 C69 63 59 73 50 78 C41 73 31 63 31 50 Z"
          fill="#0F2744"
          stroke="#C99738"
          strokeWidth="2.2"
        />
        {/* Subtle district map outline inside shield */}
        <path
          d="M38 42 L46 37 L57 40 L61 51 L51 62 L40 57 Z"
          fill="#1F6E4A"
          fillOpacity="0.45"
          stroke="#6EE7B7"
          strokeWidth="1.2"
        />
        {/* Craft motif + leaf */}
        <path d="M50 32 C55 38 55 47 50 53 C45 47 45 38 50 32 Z" fill="#C99738" />
        <path d="M50 36 V52" stroke="#0F2744" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="50" cy="65" r="2.5" fill="#FFFFFF" />
      </svg>

      {showLabel && (
        <div className="leading-tight">
          <div className="text-[11px] font-bold tracking-widest text-gold-400 uppercase">
            VILLCRAFT
          </div>
          <div className="text-xs font-semibold tracking-wide text-white">
            RURAL CRAFT MONITORING
          </div>
        </div>
      )}
    </div>
  );
}

export function VillCraftLoadingScreen({ message = 'Loading VillCraft Ecosystem...' }) {
  return (
    <div className="min-h-screen bg-cream craft-pattern-bg flex flex-col items-center justify-center p-6">
      <VillCraftLogo variant="loading" />
      <p className="mt-4 text-sm font-medium text-forest tracking-wide">{message}</p>
    </div>
  );
}
