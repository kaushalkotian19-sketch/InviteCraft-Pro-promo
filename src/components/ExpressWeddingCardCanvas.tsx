import React from 'react';
import { ExpressCardData, ExpressCardTemplateId } from '../types';
import { EXPRESS_CARD_I18N, getExpressCardTemplate } from '../data/expressCards';

interface ExpressWeddingCardCanvasProps {
  data: ExpressCardData;
  /** Compact mode scales down spacing/type cleanly for storefront grid cards */
  compact?: boolean;
  /** Show subtle preview watermark only when unpaid / in preview mode */
  showWatermark?: boolean;
  /** Optional className for outer sizing container */
  className?: string;
}

interface PetalSpec {
  left: string;
  delay: string;
  dur: string;
  drift: string;
  rot: string;
  size: number;
  color: string;
}

function getPetalsForTemplate(templateId: ExpressCardTemplateId): PetalSpec[] {
  const paletteById: Record<ExpressCardTemplateId, [string, string]> = {
    'rajwada-jharokha': ['#FF9E3D', '#F5D67B'],
    'phulkari-utsav': ['#FF8A1F', '#FFE082'],
    'eri-gamosa': ['#D6363C', '#E4B14C'],
    'loktak-lotus': ['#F48FB1', '#FCE4EC'],
    'kasavu-mullai': ['#FFFDF7', '#E6C265'],
    'mysuru-silk-sandal': ['#F5B841', '#FF9F2E'],
    'kanchi-kalash': ['#FF9F1C', '#FFE07A'],
  };
  const [c1, c2] = paletteById[templateId];
  return [
    { left: '12%', delay: '0s', dur: '7.5s', drift: '18px', rot: '140deg', size: 8, color: c1 },
    { left: '30%', delay: '1.8s', dur: '8.8s', drift: '-16px', rot: '190deg', size: 6, color: c2 },
    { left: '54%', delay: '3.2s', dur: '8.1s', drift: '20px', rot: '165deg', size: 7, color: c1 },
    { left: '74%', delay: '1.1s', dur: '9.2s', drift: '-18px', rot: '210deg', size: 7, color: c2 },
    { left: '88%', delay: '4.1s', dur: '7.9s', drift: '-14px', rot: '150deg', size: 6, color: c1 },
  ];
}

/**
 * Bespoke regional inline SVG art overlays for each of the 7 Hindu wedding styles.
 * 100% pure inline SVG + CSS — zero external images or audio files.
 */
const RegionalSvgFrame: React.FC<{ templateId: ExpressCardTemplateId }> = ({ templateId }) => {
  switch (templateId) {
    case 'rajwada-jharokha':
      return (
        <svg
          viewBox="0 0 360 640"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Bandhani dotted outer border */}
          <rect
            x="10"
            y="10"
            width="340"
            height="620"
            rx="16"
            fill="none"
            stroke="#E5BE5C"
            strokeWidth="1.5"
            strokeDasharray="3 5"
            opacity="0.72"
          />
          <rect
            x="18"
            y="18"
            width="324"
            height="604"
            rx="12"
            fill="none"
            stroke="#F5D67B"
            strokeWidth="1.2"
            opacity="0.82"
          />
          {/* Scalloped Rajasthani Jharokha Palace Arch */}
          <path
            d="M36 168 L36 122 C36 96 58 92 72 78 C86 64 98 54 118 48 C138 42 158 34 180 24 C202 34 222 42 242 48 C262 54 274 64 288 78 C302 92 324 96 324 122 L324 168"
            fill="none"
            stroke="#F5D67B"
            strokeWidth="2.2"
          />
          <path
            d="M46 166 L46 126 C46 105 66 100 80 87 C95 73 112 62 134 55 C154 49 167 43 180 35 C193 43 206 49 226 55 C248 62 265 73 280 87 C294 100 314 105 314 126 L314 166"
            fill="none"
            stroke="#FF9E3D"
            strokeWidth="1"
            opacity="0.7"
          />
          {/* Pillar lines */}
          <line x1="36" y1="168" x2="36" y2="578" stroke="#E5BE5C" strokeWidth="1.3" opacity="0.55" />
          <line x1="324" y1="168" x2="324" y2="578" stroke="#E5BE5C" strokeWidth="1.3" opacity="0.55" />
          {/* Stylized Royal Peacocks flanking the arch crown */}
          <g fill="none" stroke="#F5D67B" strokeWidth="1.4" opacity="0.9">
            {/* Left peacock */}
            <path d="M88 94 C78 88 70 92 66 102 C74 104 82 103 90 98 Z" fill="#2AB09C" fillOpacity="0.45" />
            <path d="M89 94 C94 86 99 82 105 84" strokeLinecap="round" />
            <circle cx="106" cy="84" r="2.2" fill="#F5D67B" />
            <path d="M68 98 L58 106 M66 102 L58 112 M72 103 L64 114" stroke="#FF9E3D" strokeWidth="1" />
            {/* Right peacock (mirrored) */}
            <path d="M272 94 C282 88 290 92 294 102 C286 104 278 103 270 98 Z" fill="#2AB09C" fillOpacity="0.45" />
            <path d="M271 94 C266 86 261 82 255 84" strokeLinecap="round" />
            <circle cx="254" cy="84" r="2.2" fill="#F5D67B" />
            <path d="M292 98 L302 106 M294 102 L302 112 M288 103 L296 114" stroke="#FF9E3D" strokeWidth="1" />
          </g>
          {/* Crown Kalash finial */}
          <circle cx="180" cy="24" r="4" fill="#F5D67B" />
          {/* Bottom Palace Diya */}
          <g transform="translate(180 594)">
            <ellipse cx="0" cy="-14" rx="14" ry="12" fill="#FFB84D" opacity="0.32" className="express-diya-aura" />
            <path d="M-16 0 Q0 12 16 0 Q8 4 0 4 Q-8 4 -16 0 Z" fill="#E5BE5C" />
            <path d="M0 -18 C4 -10 5 -5 0 -2 C-5 -5 -4 -10 0 -18 Z" fill="#FFD972" className="diya-flame" />
          </g>
        </svg>
      );

    case 'phulkari-utsav':
      return (
        <svg
          viewBox="0 0 360 640"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Phulkari Embroidered Diamond Band — Top & Bottom */}
          <g stroke="#FFE082" strokeWidth="1.2" opacity="0.88">
            {Array.from({ length: 11 }).map((_, idx) => {
              const cx = 30 + idx * 30;
              return (
                <g key={idx}>
                  <polygon
                    points={`${cx},14 ${cx + 12},26 ${cx},38 ${cx - 12},26`}
                    fill={idx % 2 === 0 ? '#FF8A1F' : '#F7C95B'}
                    fillOpacity="0.35"
                  />
                  <circle cx={cx} cy={26} r="2" fill="#FFE082" />
                  <polygon
                    points={`${cx},602 ${cx + 12},614 ${cx},626 ${cx - 12},614`}
                    fill={idx % 2 === 0 ? '#F7C95B' : '#FF8A1F'}
                    fillOpacity="0.35"
                  />
                  <circle cx={cx} cy={614} r="2" fill="#FFE082" />
                </g>
              );
            })}
          </g>
          {/* Inner stitched border */}
          <rect
            x="18"
            y="46"
            width="324"
            height="548"
            rx="12"
            fill="none"
            stroke="#F7C95B"
            strokeWidth="1.5"
          />
          <rect
            x="24"
            y="52"
            width="312"
            height="536"
            rx="9"
            fill="none"
            stroke="#FF8A1F"
            strokeWidth="1"
            strokeDasharray="6 4"
            opacity="0.75"
          />
          {/* Swaying Golden Kalire Hanging from Top Corners */}
          <g className="pendant-sway" style={{ transformOrigin: '54px 48px' }}>
            <line x1="54" y1="48" x2="54" y2="76" stroke="#FFE082" strokeWidth="1.4" />
            <path d="M40 90 C40 78 68 78 68 90 Z" fill="#F7C95B" opacity="0.88" />
            <path d="M44 90 L42 106 M50 90 L50 110 M58 90 L58 110 M64 90 L66 106" stroke="#FFE082" strokeWidth="1" />
            <circle cx="42" cy="108" r="2" fill="#FF8A1F" />
            <circle cx="50" cy="112" r="2.2" fill="#FFE082" />
            <circle cx="58" cy="112" r="2.2" fill="#FFE082" />
            <circle cx="66" cy="108" r="2" fill="#FF8A1F" />
          </g>
          <g className="pendant-sway" style={{ transformOrigin: '306px 48px' }}>
            <line x1="306" y1="48" x2="306" y2="76" stroke="#FFE082" strokeWidth="1.4" />
            <path d="M292 90 C292 78 320 78 320 90 Z" fill="#F7C95B" opacity="0.88" />
            <path d="M296 90 L294 106 M302 90 L302 110 M310 90 L310 110 M316 90 L318 106" stroke="#FFE082" strokeWidth="1" />
            <circle cx="294" cy="108" r="2" fill="#FF8A1F" />
            <circle cx="302" cy="112" r="2.2" fill="#FFE082" />
            <circle cx="310" cy="112" r="2.2" fill="#FFE082" />
            <circle cx="318" cy="108" r="2" fill="#FF8A1F" />
          </g>
          {/* Central Phulkari Medallion at top */}
          <g transform="translate(180 76)">
            <polygon points="0,-16 16,0 0,16 -16,0" fill="#FF8A1F" fillOpacity="0.4" stroke="#FFE082" strokeWidth="1.3" />
            <polygon points="0,-9 9,0 0,9 -9,0" fill="#FFE082" fillOpacity="0.65" />
          </g>
        </svg>
      );

    case 'eri-gamosa':
      return (
        <svg
          viewBox="0 0 360 640"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Subtle Eri Silk Crosshatch Texture */}
          <defs>
            <pattern id="eri-weave" width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M 12 0 L 0 0 0 12" fill="none" stroke="#D19F40" strokeWidth="0.4" opacity="0.22" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="360" height="640" fill="url(#eri-weave)" />
          {/* Iconic Red-and-White Gamosa Woven Borders (Top & Bottom) */}
          <rect x="0" y="14" width="360" height="5" fill="#B81D24" />
          <rect x="0" y="23" width="360" height="2" fill="#B81D24" opacity="0.7" />
          <rect x="0" y="52" width="360" height="3" fill="#B81D24" />
          <rect x="0" y="585" width="360" height="3" fill="#B81D24" />
          <rect x="0" y="615" width="360" height="2" fill="#B81D24" opacity="0.7" />
          <rect x="0" y="621" width="360" height="5" fill="#B81D24" />
          {/* Gamosa Geometric Phool Motifs */}
          {Array.from({ length: 10 }).map((_, idx) => {
            const x = 18 + idx * 36;
            return (
              <g key={idx} fill="#B81D24">
                <polygon points={`${x},30 ${x + 8},38 ${x},46 ${x - 8},38`} />
                <polygon points={`${x},34 ${x + 4},38 ${x},42 ${x - 4},38`} fill="#FCF7EC" />
                <polygon points={`${x},594 ${x + 8},602 ${x},610 ${x - 8},602`} />
                <polygon points={`${x},598 ${x + 4},602 ${x},606 ${x - 4},602`} fill="#FCF7EC" />
              </g>
            );
          })}
          {/* Side Vertical Crimson Threads */}
          <line x1="16" y1="55" x2="16" y2="585" stroke="#B81D24" strokeWidth="2" />
          <line x1="22" y1="55" x2="22" y2="585" stroke="#D19F40" strokeWidth="1" />
          <line x1="344" y1="55" x2="344" y2="585" stroke="#B81D24" strokeWidth="2" />
          <line x1="338" y1="55" x2="338" y2="585" stroke="#D19F40" strokeWidth="1" />
          {/* Graceful Kopou Phul (Foxtail Orchid) Sprigs */}
          <g className="garland-sway" style={{ transformOrigin: '36px 60px' }}>
            <path d="M36 62 C44 82 54 98 62 126" fill="none" stroke="#3F704D" strokeWidth="1.6" />
            {[74, 84, 94, 104, 114, 122].map((y, i) => (
              <g key={y} transform={`translate(${40 + i * 4} ${y})`}>
                <circle cx="-3" cy="0" r="3.4" fill="#9E4B8A" opacity="0.82" />
                <circle cx="3" cy="1" r="3" fill="#C478B2" opacity="0.88" />
                <circle cx="0" cy="0" r="1.4" fill="#FFF7FA" />
              </g>
            ))}
          </g>
          <g className="garland-sway" style={{ transformOrigin: '324px 60px' }}>
            <path d="M324 62 C316 82 306 98 298 126" fill="none" stroke="#3F704D" strokeWidth="1.6" />
            {[74, 84, 94, 104, 114, 122].map((y, i) => (
              <g key={y} transform={`translate(${320 - i * 4} ${y})`}>
                <circle cx="3" cy="0" r="3.4" fill="#9E4B8A" opacity="0.82" />
                <circle cx="-3" cy="1" r="3" fill="#C478B2" opacity="0.88" />
                <circle cx="0" cy="0" r="1.4" fill="#FFF7FA" />
              </g>
            ))}
          </g>
        </svg>
      );

    case 'loktak-lotus':
      return (
        <svg
          viewBox="0 0 360 640"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Bamboo Weave Outer Frame */}
          <rect
            x="14"
            y="14"
            width="332"
            height="612"
            rx="14"
            fill="none"
            stroke="#E6C265"
            strokeWidth="2.2"
          />
          <rect
            x="22"
            y="22"
            width="316"
            height="596"
            rx="10"
            fill="none"
            stroke="#C99F45"
            strokeWidth="1.1"
            strokeDasharray="10 5"
          />
          {/* Bamboo Segment Knots along sides */}
          {[110, 220, 330, 440, 530].map((y) => (
            <g key={y} stroke="#F5DA88" strokeWidth="1.5" opacity="0.78">
              <line x1="11" y1={y} x2="25" y2={y} />
              <line x1="335" y1={y} x2="349" y2={y} />
            </g>
          ))}
          {/* Top Sacred Pink Loktak Lotus Bloom */}
          <g transform="translate(180 72)">
            <ellipse cx="0" cy="14" rx="46" ry="8" fill="#176C54" opacity="0.65" />
            <path d="M0 -24 C10 -10 12 4 0 14 C-12 4 -10 -10 0 -24 Z" fill="#F48FB1" stroke="#FCE4EC" strokeWidth="0.9" />
            <path d="M-16 -16 C-2 -6 0 6 -6 14 C-18 8 -22 -4 -16 -16 Z" fill="#EC6F99" stroke="#FCE4EC" strokeWidth="0.8" />
            <path d="M16 -16 C22 -4 18 8 6 14 C0 6 2 -6 16 -16 Z" fill="#EC6F99" stroke="#FCE4EC" strokeWidth="0.8" />
            <path d="M-30 -4 C-16 -2 -10 8 -14 14 C-26 14 -34 6 -30 -4 Z" fill="#F8BBD0" opacity="0.88" />
            <path d="M30 -4 C34 6 26 14 14 14 C10 8 16 -2 30 -4 Z" fill="#F8BBD0" opacity="0.88" />
            <circle cx="0" cy="4" r="3" fill="#F5DA88" />
          </g>
          {/* Bottom Floating Lotus & Lake Ripples */}
          <g transform="translate(180 578)">
            <ellipse cx="0" cy="10" rx="58" ry="9" fill="none" stroke="#F5DA88" strokeWidth="0.9" opacity="0.45" />
            <ellipse cx="0" cy="12" rx="84" ry="13" fill="none" stroke="#E6C265" strokeWidth="0.7" opacity="0.3" />
            <path d="M0 -18 C8 -6 9 4 0 10 C-9 4 -8 -6 0 -18 Z" fill="#F48FB1" />
            <path d="M-14 -10 C-3 -4 -2 4 -6 10 C-15 6 -18 -2 -14 -10 Z" fill="#F8BBD0" />
            <path d="M14 -10 C18 -2 15 6 6 10 C2 4 3 -4 14 -10 Z" fill="#F8BBD0" />
          </g>
        </svg>
      );

    case 'kasavu-mullai':
      return (
        <svg
          viewBox="0 0 360 640"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Authentic Kerala Kasavu Gold Zari Border Bands */}
          <rect x="0" y="14" width="360" height="14" fill="#D9AE49" opacity="0.88" />
          <rect x="0" y="31" width="360" height="2.5" fill="#1C5B38" opacity="0.82" />
          <rect x="0" y="612" width="360" height="14" fill="#D9AE49" opacity="0.88" />
          <rect x="0" y="606" width="360" height="2.5" fill="#1C5B38" opacity="0.82" />
          {/* Side Gold Zari Lines */}
          <rect x="14" y="34" width="4" height="572" fill="#D9AE49" opacity="0.75" />
          <rect x="342" y="34" width="4" height="572" fill="#D9AE49" opacity="0.75" />
          {/* Hanging White Jasmine (Mullai) Garlands */}
          <g className="garland-sway" style={{ transformOrigin: '180px 34px' }}>
            <path d="M26 34 Q102 88 180 42 Q258 88 334 34" fill="none" stroke="#1C5B38" strokeWidth="1.4" opacity="0.55" />
            {[42, 62, 84, 106, 128, 150, 210, 232, 254, 276, 298, 318].map((x, idx) => {
              const dist = Math.abs(x - (x < 180 ? 102 : 258));
              const y = 66 - dist * 0.34;
              return (
                <g key={idx}>
                  <circle cx={x} cy={y} r="4.5" fill="#FFFFFF" stroke="#D9AE49" strokeWidth="0.7" />
                  <circle cx={x} cy={y + 8} r="3.4" fill="#FFFDF6" stroke="#C6962C" strokeWidth="0.6" />
                </g>
              );
            })}
            {/* Vertical Jasmine Tassels */}
            {[56, 304].map((x) => (
              <g key={x}>
                {[56, 68, 80, 92, 104].map((y) => (
                  <circle key={y} cx={x} cy={y} r="3.8" fill="#FFFFFF" stroke="#D9AE49" strokeWidth="0.7" />
                ))}
                <circle cx={x} cy="114" r="4" fill="#D97A29" />
              </g>
            ))}
          </g>
          {/* Traditional Kerala Brass Nilavilakku Lamp at Bottom */}
          <g transform="translate(180 572)">
            <circle cx="0" cy="-28" r="18" fill="#F3B43F" opacity="0.32" className="express-diya-aura" />
            {/* Flame */}
            <path d="M0 -39 C4 -30 4 -25 0 -22 C-4 -25 -4 -30 0 -39 Z" fill="#F59E0B" className="diya-flame" />
            <path d="M-14 -28 C-11 -23 -12 -19 -14 -18 C-17 -19 -17 -23 -14 -28 Z" fill="#F59E0B" className="diya-flame" />
            <path d="M14 -28 C17 -23 17 -19 14 -18 C12 -19 11 -23 14 -28 Z" fill="#F59E0B" className="diya-flame" />
            {/* Lamp top bowl */}
            <path d="M-20 -18 Q0 -10 20 -18 L12 -10 L-12 -10 Z" fill="#B6841E" />
            {/* Central brass pillar */}
            <rect x="-2.5" y="-12" width="5" height="24" fill="#C6962C" />
            {/* Stepped brass base */}
            <ellipse cx="0" cy="14" rx="14" ry="4" fill="#B6841E" />
            <ellipse cx="0" cy="18" rx="20" ry="4.5" fill="#9A6D14" />
          </g>
        </svg>
      );

    case 'mysuru-silk-sandal':
      return (
        <svg
          viewBox="0 0 360 640"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Mysuru Silk Gold Zari Border */}
          <rect x="12" y="12" width="336" height="616" rx="14" fill="none" stroke="#E8C067" strokeWidth="2.4" />
          <rect x="20" y="20" width="320" height="600" rx="10" fill="none" stroke="#F6D98A" strokeWidth="1" opacity="0.85" />
          {/* Zari Checks Pattern Along Bottom */}
          {Array.from({ length: 14 }).map((_, i) => (
            <rect
              key={i}
              x={26 + i * 22}
              y={594}
              width="12"
              height="12"
              transform={`rotate(45 ${32 + i * 22} 600)`}
              fill="#F6D98A"
              fillOpacity="0.28"
              stroke="#E8C067"
              strokeWidth="0.8"
            />
          ))}
          {/* Mango-Leaf & Marigold Toran Across Top */}
          <g className="garland-sway" style={{ transformOrigin: '180px 22px' }}>
            <path d="M24 24 Q180 54 336 24" fill="none" stroke="#E8C067" strokeWidth="1.5" />
            {[46, 76, 106, 136, 166, 194, 224, 254, 284, 314].map((x, idx) => (
              <g key={x} transform={`translate(${x} ${30 + Math.sin((idx / 9) * Math.PI) * 14})`}>
                <path d="M0 0 C-7 10 -6 22 0 30 C6 22 7 10 0 0 Z" fill="#2D7A47" stroke="#A7DFB7" strokeWidth="0.6" />
                <circle cx="0" cy="2" r="4.8" fill={idx % 2 === 0 ? '#FF9F2E' : '#F2B84B'} />
              </g>
            ))}
          </g>
          {/* Hoysala Temple Crest Arch */}
          <path
            d="M64 136 C64 96 116 74 180 74 C244 74 296 96 296 136"
            fill="none"
            stroke="#F6D98A"
            strokeWidth="1.8"
          />
          <circle cx="180" cy="74" r="6" fill="#F2B84B" stroke="#FFF6E8" strokeWidth="1" />
        </svg>
      );

    case 'kanchi-kalash':
      return (
        <svg
          viewBox="0 0 360 640"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Kanjeevaram Temple-Peak Gold Border */}
          <rect x="12" y="12" width="336" height="616" rx="14" fill="none" stroke="#F5C443" strokeWidth="2.5" />
          <rect x="20" y="20" width="320" height="600" rx="10" fill="none" stroke="#FFE07A" strokeWidth="1.1" />
          {/* Temple Gopuram Triangles along Bottom Border */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const x = 26 + idx * 26;
            return (
              <polygon
                key={idx}
                points={`${x},616 ${x + 13},594 ${x + 26},616`}
                fill="#F5C443"
                fillOpacity="0.42"
                stroke="#FFE07A"
                strokeWidth="0.9"
              />
            );
          })}
          {/* Marigold Festoons */}
          <g className="garland-sway" style={{ transformOrigin: '180px 24px' }}>
            <path d="M22 24 Q96 76 180 34 Q264 76 338 24" fill="none" stroke="#FFE07A" strokeWidth="1.2" />
            {[40, 62, 86, 110, 134, 226, 250, 274, 298, 320].map((x, i) => {
              const dist = Math.abs(x - (x < 180 ? 96 : 264));
              const y = 58 - dist * 0.36;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="6"
                  fill={i % 2 === 0 ? '#FF9F1C' : '#F5C443'}
                  stroke="#FFF3C4"
                  strokeWidth="0.8"
                />
              );
            })}
          </g>
          {/* Sacred Purna Kalash with Mango Leaves & Coconut at Crown */}
          <g transform="translate(180 86)">
            <ellipse cx="0" cy="-6" rx="22" ry="18" fill="#FFE07A" opacity="0.22" className="express-diya-aura" />
            {/* Mango Leaves */}
            <path d="M-2 -14 C-18 -26 -24 -12 -10 -4 Z" fill="#2F8A49" stroke="#C5F2CE" strokeWidth="0.6" />
            <path d="M2 -14 C18 -26 24 -12 10 -4 Z" fill="#2F8A49" stroke="#C5F2CE" strokeWidth="0.6" />
            <path d="M0 -18 C-6 -32 6 -32 0 -18 Z" fill="#2F8A49" />
            {/* Coconut */}
            <ellipse cx="0" cy="-12" rx="9" ry="10" fill="#8C4B24" stroke="#F5C443" strokeWidth="1" />
            {/* Golden Kalash Pot */}
            <path
              d="M-12 -4 C-18 6 -16 18 0 20 C16 18 18 6 12 -4 Z"
              fill="#F5C443"
              stroke="#FFF3C4"
              strokeWidth="1.1"
            />
            <rect x="-10" y="-7" width="20" height="4" rx="2" fill="#FFE07A" />
            {/* Sacred Swastika / Tilak dot */}
            <circle cx="0" cy="8" r="2.6" fill="#9B1A16" />
          </g>
        </svg>
      );
  }
};

export const ExpressWeddingCardCanvas: React.FC<ExpressWeddingCardCanvasProps> = ({
  data,
  compact = false,
  showWatermark = false,
  className = '',
}) => {
  const tpl = getExpressCardTemplate(data.templateId);
  const copy = EXPRESS_CARD_I18N[data.languageCode] ?? EXPRESS_CARD_I18N.en;
  const petals = getPetalsForTemplate(tpl.id);
  const { palette } = tpl;

  const bride = data.brideName.trim() || tpl.sample.brideName;
  const groom = data.groomName.trim() || tpl.sample.groomName;
  const parents = data.parentsBlessing?.trim() || '';
  const dateText = data.weddingDate.trim() || tpl.sample.weddingDate;
  const timeText = data.weddingTime.trim() || tpl.sample.weddingTime;
  const venueText = data.venueAddress.trim() || tpl.sample.venueAddress;

  return (
    <div
      className={`relative aspect-[9/16] w-full overflow-hidden rounded-2xl select-none shadow-[0_20px_50px_-18px_rgba(24,10,6,0.45)] ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 24%, ${palette.bgMid} 0%, ${palette.bgStart} 54%, ${palette.bgEnd} 100%)`,
        color: palette.textPrimary,
      }}
    >
      {/* Subtle Shimmering Gold Foil Sweep (GPU compositor-only) */}
      <div
        className="express-foil-sweep pointer-events-none absolute inset-y-0 -left-1/3 w-1/3"
        style={{
          background: palette.isLight
            ? 'linear-gradient(90deg, transparent, rgba(217,174,73,0.18), transparent)'
            : 'linear-gradient(90deg, transparent, rgba(255,236,179,0.16), transparent)',
        }}
        aria-hidden="true"
      />

      {/* Lightweight Floating Marigold / Jasmine / Lotus Petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {petals.map((petal, idx) => (
          <span
            key={idx}
            className="express-petal absolute -top-3 rounded-full"
            style={
              {
                left: petal.left,
                width: compact ? `${Math.max(4, petal.size - 2)}px` : `${petal.size}px`,
                height: compact ? `${Math.max(6, petal.size)}px` : `${petal.size + 3}px`,
                backgroundColor: petal.color,
                borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
                '--ex-delay': petal.delay,
                '--ex-dur': petal.dur,
                '--ex-drift': petal.drift,
                '--ex-rot': petal.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Bespoke Regional SVG Frame & Art */}
      <RegionalSvgFrame templateId={tpl.id} />

      {/* Main Wedding Typography Content Layer */}
      <div
        className={`relative z-10 h-full w-full flex flex-col items-center justify-between text-center ${
          compact
            ? 'px-5 pt-[20%] pb-[13%]'
            : 'px-8 sm:px-10 pt-[21%] pb-[13.5%]'
        }`}
      >
        {/* Top Invocation & Shubh Vivah Header */}
        <div className={compact ? 'space-y-0.5' : 'space-y-1.5'}>
          <p
            className={
              compact
                ? 'text-[8px] font-semibold tracking-[0.14em]'
                : 'text-[11px] sm:text-xs font-semibold tracking-[0.18em]'
            }
            style={{ color: palette.gold }}
          >
            {copy.invocation}
          </p>
          <p
            className={
              compact
                ? 'text-[7px] uppercase tracking-[0.16em] opacity-90'
                : 'text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-semibold opacity-90'
            }
            style={{ color: palette.textSecondary }}
          >
            {copy.shubhVivah}
          </p>
          {parents && (
            <p
              className={`mx-auto leading-snug ${
                compact
                  ? 'text-[6.5px] max-w-[155px] line-clamp-2 pt-0.5'
                  : 'text-[10.5px] sm:text-xs max-w-[260px] pt-1'
              }`}
              style={{ color: palette.textSecondary }}
            >
              {parents}
            </p>
          )}
        </div>

        {/* Couple Names Centerpiece */}
        <div className={compact ? 'space-y-0.5 my-1' : 'space-y-1.5 my-2'}>
          <h3
            className={`font-serif font-semibold leading-[1.08] tracking-tight ${
              compact ? 'text-[15px] sm:text-[17px]' : 'text-[28px] sm:text-[34px]'
            }`}
            style={{ color: palette.textPrimary }}
          >
            {bride}
          </h3>

          <div className="flex items-center justify-center gap-2">
            <span
              className={compact ? 'w-5 h-[1px]' : 'w-10 h-[1px]'}
              style={{ backgroundColor: palette.gold }}
            />
            <span
              className={`font-serif italic ${
                compact ? 'text-[9px]' : 'text-sm sm:text-base'
              }`}
              style={{ color: palette.gold }}
            >
              {copy.weds}
            </span>
            <span
              className={compact ? 'w-5 h-[1px]' : 'w-10 h-[1px]'}
              style={{ backgroundColor: palette.gold }}
            />
          </div>

          <h3
            className={`font-serif font-semibold leading-[1.08] tracking-tight ${
              compact ? 'text-[15px] sm:text-[17px]' : 'text-[28px] sm:text-[34px]'
            }`}
            style={{ color: palette.textPrimary }}
          >
            {groom}
          </h3>
        </div>

        {/* Date, Muhurat & Venue Block */}
        <div
          className={`w-full rounded-xl border ${
            compact ? 'px-2.5 py-2 space-y-1' : 'px-4 py-3.5 space-y-2'
          }`}
          style={{
            backgroundColor: palette.isLight
              ? 'rgba(255, 255, 255, 0.72)'
              : 'rgba(0, 0, 0, 0.28)',
            borderColor: `${palette.border}66`,
          }}
        >
          <div>
            <p
              className={
                compact
                  ? 'text-[6px] uppercase tracking-[0.16em] opacity-80'
                  : 'text-[9px] uppercase tracking-[0.2em] font-semibold opacity-80'
              }
              style={{ color: palette.gold }}
            >
              {copy.dateLabel} · {copy.muhuratLabel}
            </p>
            <p
              className={`font-serif font-semibold leading-tight mt-0.5 ${
                compact ? 'text-[9px] truncate' : 'text-sm sm:text-base'
              }`}
              style={{ color: palette.textPrimary }}
            >
              {dateText}
            </p>
            <p
              className={`font-medium ${
                compact ? 'text-[7.5px] truncate' : 'text-[11px] sm:text-xs mt-0.5'
              }`}
              style={{ color: palette.gold }}
            >
              {timeText}
            </p>
          </div>

          <div
            className="w-12 h-[1px] mx-auto opacity-45"
            style={{ backgroundColor: palette.gold }}
          />

          <div>
            <p
              className={
                compact
                  ? 'text-[6px] uppercase tracking-[0.16em] opacity-80'
                  : 'text-[9px] uppercase tracking-[0.2em] font-semibold opacity-80'
              }
              style={{ color: palette.gold }}
            >
              {copy.venueLabel}
            </p>
            <p
              className={`leading-snug mt-0.5 whitespace-pre-line ${
                compact
                  ? 'text-[7px] line-clamp-2'
                  : 'text-[11px] sm:text-xs max-w-[260px] mx-auto'
              }`}
              style={{ color: palette.textSecondary }}
            >
              {venueText}
            </p>
          </div>
        </div>

        {/* Footer Blessing Line */}
        <p
          className={`italic font-serif leading-snug ${
            compact
              ? 'text-[6.5px] max-w-[140px] truncate'
              : 'text-[11px] sm:text-xs max-w-[240px]'
          }`}
          style={{ color: palette.textSecondary }}
        >
          {copy.footerBlessing}
        </p>
      </div>

      {/* Subtle Preview Watermark (Removed completely on approved live links & PNG downloads) */}
      {showWatermark && (
        <div
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          aria-hidden="true"
        >
          <span
            className={`-rotate-24 font-mono uppercase tracking-[0.28em] font-bold border px-3 py-1 rounded ${
              compact ? 'text-[7px]' : 'text-xs'
            }`}
            style={{
              color: palette.isLight ? 'rgba(74, 14, 23, 0.24)' : 'rgba(255, 240, 196, 0.22)',
              borderColor: palette.isLight ? 'rgba(74, 14, 23, 0.16)' : 'rgba(255, 240, 196, 0.16)',
              backgroundColor: palette.isLight ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)',
            }}
          >
            InviteCraft Pro Preview
          </span>
        </div>
      )}
    </div>
  );
};
