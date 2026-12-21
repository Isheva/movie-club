/**
 * Hand-drawn Christmas illustrations in a flat, printed-card style:
 * dark ink outlines, a limited red / pine / gold / cream palette.
 */
const INK = "#231710";
const RED = "#b8283a";
const RED_D = "#8e1f2d";
const PINE = "#2c6b4f";
const PINE_D = "#1c4a36";
const GOLD = "#d9a441";
const CREAM = "#fffcf5";
const BROWN = "#7a4e2c";
const SKY = "#dfe9ec";

type P = { className?: string };
const line = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export function CocoaMug({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <g fill="none" stroke={INK} strokeOpacity=".45" strokeWidth="3" strokeLinecap="round">
        <path d="M78 58c-10-10 8-16 0-30" />
        <path d="M100 54c-10-10 8-16 0-30" />
        <path d="M122 58c-10-10 8-16 0-30" />
      </g>
      <ellipse cx="98" cy="176" rx="72" ry="11" fill={PINE} {...line} />
      <path d="M146 96c34-2 34 52 0 50" fill="none" stroke={INK} strokeWidth="19" strokeLinecap="round" />
      <path d="M146 96c34-2 34 52 0 50" fill="none" stroke={RED} strokeWidth="11" strokeLinecap="round" />
      <path d="M50 80h96v72a22 22 0 0 1-22 22H72a22 22 0 0 1-22-22z" fill={RED} {...line} />
      <rect x="50" y="112" width="96" height="18" fill={CREAM} {...line} />
      {[62, 80, 98, 116, 134].map((x) => (
        <path key={x} d={`M${x - 5} 121l5-5 5 5-5 5z`} fill={PINE} />
      ))}
      <ellipse cx="98" cy="80" rx="48" ry="10" fill="#6b3f26" {...line} />
      <rect x="72" y="68" width="16" height="13" rx="4" fill={CREAM} {...line} strokeWidth={2.5} transform="rotate(-12 80 74)" />
      <rect x="94" y="70" width="16" height="13" rx="4" fill={CREAM} {...line} strokeWidth={2.5} transform="rotate(8 102 76)" />
      <rect x="84" y="62" width="14" height="12" rx="4" fill={CREAM} {...line} strokeWidth={2.5} />
      {/* candy cane */}
      <path d="M128 84V44a12 12 0 0 1 24 0v6" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
      <path d="M128 84V44a12 12 0 0 1 24 0v6" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />
      <path d="M128 84V44a12 12 0 0 1 24 0v6" fill="none" stroke={RED} strokeWidth="6" strokeDasharray="5 6" />
      <path d="M62 92v40" stroke={CREAM} strokeOpacity=".35" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function PopcornBucket({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      {[
        [60, 62, 18],
        [82, 48, 20],
        [108, 44, 21],
        [134, 52, 19],
        [148, 70, 16],
        [72, 78, 17],
        [98, 70, 18],
        [124, 74, 18],
        [50, 80, 14],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i % 3 === 0 ? "#fbe7b0" : CREAM} {...line} />
          <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.28} fill="#f3d98c" />
        </g>
      ))}
      <path d="M44 86h112l-14 96H58z" fill={CREAM} {...line} />
      <clipPath id="pc-clip">
        <path d="M44 86h112l-14 96H58z" />
      </clipPath>
      <g clipPath="url(#pc-clip)" fill={RED}>
        {[44, 76, 108, 140].map((x) => (
          <path key={x} d={`M${x} 86h16l-4 96h-14z`} />
        ))}
      </g>
      <path d="M44 86h112l-14 96H58z" fill="none" {...line} />
      <rect x="38" y="80" width="124" height="14" rx="4" fill={RED_D} {...line} />
      <circle cx="100" cy="134" r="20" fill={CREAM} {...line} />
      <path d="M100 120l4 9h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z" fill={GOLD} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function Stocking({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <path d="M100 8v22" stroke={INK} strokeWidth="3" />
      <path d="M86 28h30" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {/* things peeking out */}
      <path d="M78 52V26a10 10 0 0 1 20 0v4" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <path d="M78 52V26a10 10 0 0 1 20 0v4" fill="none" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
      <path d="M78 52V26a10 10 0 0 1 20 0v4" fill="none" stroke={RED} strokeWidth="5" strokeDasharray="4 5" />
      <rect x="102" y="20" width="34" height="40" rx="3" fill={GOLD} {...line} transform="rotate(14 119 40)" />
      <path d="M112 30h16M112 38h16M112 46h10" stroke={INK} strokeWidth="2.5" transform="rotate(14 119 40)" />
      <path d="M62 56h82v62l14 18c16 22 2 54-30 52l-40-2c-22-2-34-28-18-44l-8-8z" fill={RED} {...line} />
      <path d="M126 160c10-4 26 0 30 10-2 12-14 20-30 18z" fill={PINE} {...line} />
      <rect x="54" y="44" width="98" height="26" rx="12" fill={CREAM} {...line} />
      {[66, 82, 98, 114, 130, 142].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 53 : 61} r="3" fill={INK} opacity=".12" />
      ))}
      <path d="M84 92l3 7h8l-6 4 2 8-7-5-7 5 2-8-6-4h8z" fill={GOLD} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M108 104l2 5h5l-4 3 1.5 5-4.5-3-4.5 3 1.5-5-4-3h5z" fill={CREAM} />
    </svg>
  );
}

function Bow({ x, y, s = 1, color = GOLD }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0c-10-14-30-12-26 0 3 10 18 8 26 0z" fill={color} {...line} strokeWidth={3} />
      <path d="M0 0c10-14 30-12 26 0-3 10-18 8-26 0z" fill={color} {...line} strokeWidth={3} />
      <circle r="6" fill={color} {...line} strokeWidth={3} />
    </g>
  );
}

export function GiftStack({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      {/* bottom: big red box */}
      <rect x="22" y="112" width="104" height="70" rx="3" fill={RED} {...line} />
      <rect x="66" y="112" width="16" height="70" fill={GOLD} {...line} strokeWidth={3} />
      <rect x="18" y="104" width="112" height="16" rx="3" fill={RED_D} {...line} />
      <rect x="66" y="104" width="16" height="16" fill={GOLD} {...line} strokeWidth={3} />
      {/* right: green box */}
      <rect x="120" y="130" width="62" height="52" rx="3" fill={PINE} {...line} />
      <path d="M120 156h62M151 130v52" stroke={CREAM} strokeWidth="7" />
      <path d="M120 156h62M151 130v52" stroke={RED} strokeWidth="3" />
      {/* top: cream box with dots */}
      <rect x="40" y="58" width="72" height="48" rx="3" fill={CREAM} {...line} />
      {[
        [52, 70],
        [72, 92],
        [96, 72],
        [56, 96],
        [100, 96],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill={RED} />
      ))}
      <rect x="69" y="58" width="12" height="48" fill={PINE} {...line} strokeWidth={3} />
      <Bow x={75} y={56} s={1.05} color={RED} />
      <Bow x={74} y={104} s={0.9} />
      <Bow x={151} y={130} s={0.75} />
      {/* gift tag */}
      <path d="M150 80l26 8-6 20-26-8z" fill={CREAM} {...line} strokeWidth={3} />
      <circle cx="154" cy="86" r="2.5" fill={INK} />
      <path d="M152 86c-12-6-20 10-30 26" fill="none" stroke={INK} strokeWidth="2" />
      <text x="159" y="101" fontFamily="Georgia, serif" fontSize="12" fontWeight="bold" fill={RED} transform="rotate(17 160 96)">
        ?
      </text>
    </svg>
  );
}

export function SnowGlobe({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <clipPath id="sg-clip">
          <circle cx="100" cy="88" r="68" />
        </clipPath>
      </defs>
      <circle cx="100" cy="88" r="68" fill={SKY} />
      <g clipPath="url(#sg-clip)">
        <path d="M24 128c30-16 60-18 80-10s44 6 76-6v60H24z" fill={CREAM} {...line} />
        <rect x="70" y="92" width="40" height="32" fill={RED} {...line} />
        <path d="M64 94l26-22 26 22z" fill={CREAM} {...line} />
        <rect x="84" y="106" width="12" height="18" fill={GOLD} {...line} strokeWidth={2.5} />
        <path d="M134 74l14 22h-7l10 16h-34l10-16h-7z" fill={PINE} {...line} strokeWidth={3} />
        <rect x="138" y="112" width="6" height="8" fill={BROWN} />
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={40 + ((i * 47) % 120)} cy={34 + ((i * 29) % 80)} r={i % 3 ? 2.2 : 3} fill={CREAM} />
        ))}
      </g>
      <circle cx="100" cy="88" r="68" fill="none" {...line} />
      <path d="M58 52a52 52 0 0 1 30-20" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" opacity=".8" />
      <path d="M44 150h112l12 34H32z" fill={RED} {...line} />
      <rect x="40" y="146" width="120" height="10" rx="3" fill={RED_D} {...line} />
      <rect x="72" y="162" width="56" height="14" rx="2" fill={CREAM} {...line} strokeWidth={2.5} />
      <path d="M80 169h40" stroke={GOLD} strokeWidth="3" strokeDasharray="4 3" />
    </svg>
  );
}

export function VintageTV({ className = "" }: P) {
  return (
    <svg viewBox="0 0 220 200" className={className} aria-hidden>
      <path d="M92 40L64 8M128 40l28-32" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="64" cy="8" r="5" fill={RED} {...line} strokeWidth={2.5} />
      <circle cx="156" cy="8" r="5" fill={RED} {...line} strokeWidth={2.5} />
      <path d="M86 44h48l-8-8h-32z" fill={BROWN} {...line} strokeWidth={3} />
      <path d="M54 170l-8 24M166 170l8 24" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <rect x="18" y="42" width="184" height="132" rx="18" fill={RED} {...line} />
      <rect x="32" y="56" width="124" height="102" rx="14" fill="#1d2b3a" {...line} />
      {/* on screen: a tree in the snow */}
      <path d="M40 140c20-8 50-10 70-4s30 4 40 0v16H40z" fill={CREAM} />
      <path d="M94 74l14 20h-7l11 16h-8l12 18H76l12-18h-8l11-16h-7z" fill={PINE} />
      <path d="M94 66l2.5 5h5.5l-4.5 3.5 1.5 5.5-5-3.2-5 3.2 1.5-5.5-4.5-3.5h5.5z" fill={GOLD} />
      <rect x="90" y="128" width="8" height="8" fill={BROWN} />
      {[
        [48, 70],
        [62, 96],
        [130, 74],
        [140, 104],
        [118, 64],
        [54, 120],
        [146, 128],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill={CREAM} />
      ))}
      <path d="M44 66a40 40 0 0 1 24-6" stroke={CREAM} strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="32" y="56" width="124" height="102" rx="14" fill="none" {...line} />
      {/* knobs + speaker */}
      <rect x="166" y="56" width="26" height="102" rx="8" fill={RED_D} {...line} strokeWidth={3} />
      <circle cx="179" cy="74" r="8" fill={GOLD} {...line} strokeWidth={3} />
      <circle cx="179" cy="98" r="8" fill={GOLD} {...line} strokeWidth={3} />
      {[118, 126, 134, 142].map((y) => (
        <path key={y} d={`M171 ${y}h16`} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export function Wreath({ className = "" }: P) {
  const leaves = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2;
    const r = i % 2 ? 58 : 46;
    return { x: 100 + Math.cos(a) * r, y: 96 + Math.sin(a) * r, rot: (a * 180) / Math.PI + (i % 2 ? 40 : -40) };
  });
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <circle cx="100" cy="96" r="52" fill="none" stroke={PINE_D} strokeWidth="30" />
      {leaves.map((l, i) => (
        <ellipse
          key={i}
          cx={l.x}
          cy={l.y}
          rx="16"
          ry="7"
          fill={i % 3 ? PINE : "#3a8361"}
          stroke={INK}
          strokeWidth="2.5"
          transform={`rotate(${l.rot} ${l.x} ${l.y})`}
        />
      ))}
      {[20, 70, 115, 160, 205, 250, 300, 340].map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        return <circle key={i} cx={100 + Math.cos(a) * 52} cy={96 + Math.sin(a) * 52} r="6" fill={RED} stroke={INK} strokeWidth="2.5" />;
      })}
      <path d="M92 150l-16 40 12-4 6 10 6-44zM108 150l16 40-12-4-6 10-6-44z" fill={RED} {...line} strokeWidth={3} />
      <Bow x={100} y={150} s={1.25} color={RED} />
    </svg>
  );
}

export function Gingerbread({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <path
        d="M100 18a26 26 0 0 1 22 40h22a14 14 0 0 1 0 28h-20l14 62a15 15 0 0 1-28 8l-10-36-10 36a15 15 0 0 1-28-8l14-62H56a14 14 0 0 1 0-28h22a26 26 0 0 1 22-40z"
        fill="#b5763f"
        {...line}
      />
      <path
        d="M100 26a18 18 0 0 1 0 36M62 66h14M124 66h14M72 150c4 6 10 6 12 2M116 152c2 4 8 4 12-2"
        fill="none"
        stroke={CREAM}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="3 5"
      />
      <circle cx="91" cy="40" r="3.5" fill={INK} />
      <circle cx="109" cy="40" r="3.5" fill={INK} />
      <path d="M90 50c6 6 14 6 20 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="80" r="5" fill={RED} {...line} strokeWidth={2} />
      <circle cx="100" cy="98" r="5" fill={PINE} {...line} strokeWidth={2} />
      <circle cx="100" cy="116" r="5" fill={RED} {...line} strokeWidth={2} />
      <path d="M88 64l12 6 12-6-4 12h-16z" fill={RED} {...line} strokeWidth={2.5} />
    </svg>
  );
}

export function OpenBook({ className = "" }: P) {
  return (
    <svg viewBox="0 0 220 180" className={className} aria-hidden>
      <path d="M20 40c30-12 60-12 90 4 30-16 60-16 90-4v112c-30-12-60-12-90 4-30-16-60-16-90-4z" fill={RED} {...line} />
      <path d="M28 34c28-10 56-8 82 8v108c-26-14-54-16-82-6z" fill={CREAM} {...line} />
      <path d="M192 34c-28-10-56-8-82 8v108c26-14 54-16 82-6z" fill={CREAM} {...line} />
      {[60, 74, 88, 102, 116].map((y) => (
        <g key={y} fill="none" stroke={INK} strokeOpacity=".25" strokeWidth="2.5" strokeLinecap="round">
          <path d={`M42 ${y}c18-4 36-3 54 3`} />
          <path d={`M124 ${y + 3}c18-6 36-7 54-3`} />
        </g>
      ))}
      <path d="M150 34v66l8-8 8 8V30" fill={PINE} {...line} strokeWidth={3} />
      {/* holly */}
      <path d="M40 132c8-10 22-10 26 2-10 2-18 6-26-2z" fill={PINE} {...line} strokeWidth={2.5} />
      <path d="M58 136c4-12 18-14 24-4-8 4-14 10-24 4z" fill={PINE} {...line} strokeWidth={2.5} />
      <circle cx="58" cy="132" r="5" fill={RED} {...line} strokeWidth={2} />
      <circle cx="66" cy="128" r="4.5" fill={RED} {...line} strokeWidth={2} />
    </svg>
  );
}

export function WallCalendar({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <path d="M100 10L60 40M100 10l40 30" stroke={INK} strokeWidth="3" />
      <circle cx="100" cy="10" r="5" fill={GOLD} {...line} strokeWidth={2.5} />
      <rect x="34" y="40" width="132" height="146" rx="8" fill={CREAM} {...line} />
      <path d="M34 48a8 8 0 0 1 8-8h116a8 8 0 0 1 8 8v30H34z" fill={RED} {...line} />
      <text x="100" y="68" textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fontWeight="bold" letterSpacing="3" fill={CREAM}>
        DECEMBER
      </text>
      {Array.from({ length: 24 }, (_, i) => {
        const x = 46 + (i % 6) * 19;
        const y = 92 + Math.floor(i / 6) * 22;
        const done = i < 17;
        return (
          <g key={i}>
            <rect x={x} y={y} width="15" height="17" rx="2" fill={i === 23 ? GOLD : "none"} stroke={INK} strokeOpacity=".3" strokeWidth="1.5" />
            {done && <path d={`M${x + 2} ${y + 9}l4 4 8-10`} fill="none" stroke={i % 2 ? PINE : RED} strokeWidth="2.6" strokeLinecap="round" />}
          </g>
        );
      })}
      <path d="M142 160c6-8 18-8 20 2-8 2-14 4-20-2z" fill={PINE} {...line} strokeWidth={2.5} />
      <circle cx="142" cy="164" r="4.5" fill={RED} {...line} strokeWidth={2} />
    </svg>
  );
}

export function StarTopper({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <path
            key={i}
            d={`M${100 + Math.cos(a) * 70} ${88 + Math.sin(a) * 70}L${100 + Math.cos(a) * 88} ${88 + Math.sin(a) * 88}`}
            stroke={GOLD}
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      })}
      <path d="M100 18l19 42 46 4-35 30 11 45-41-24-41 24 11-45-35-30 46-4z" fill={GOLD} {...line} />
      <path d="M100 40l10 24 26 2-20 17 6 26-22-13" fill="none" stroke={CREAM} strokeWidth="4" strokeLinecap="round" strokeOpacity=".6" />
      <path d="M44 150c20-10 92-10 112 0l-8 18 8 18c-20-10-92-10-112 0l8-18z" fill={RED} {...line} />
      <text x="100" y="176" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="bold" fill={CREAM}>
        No.1
      </text>
    </svg>
  );
}

/** Santa's sleigh and reindeer crossing a big moon. */
export function SleighMoon({ className = "" }: P) {
  const deer = (x: number, y: number, s = 1) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={INK}>
      <ellipse cx="0" cy="0" rx="16" ry="7" />
      <path d="M12-3c6-4 8-12 6-16l4-2c2 6 0 14-6 20z" />
      <circle cx="20" cy="-19" r="5" />
      <path d="M18-24l-4-10M18-28l-8-2M22-24l4-10M24-29l6-3" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M-10 4l-8 12M-6 5l-2 14M8 4l10 10M10 4l4 14" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 420 200" className={className} aria-hidden>
      <circle cx="280" cy="104" r="88" fill="#f3e3b9" />
      <circle cx="250" cy="80" r="10" fill="#e6d19e" />
      <circle cx="312" cy="134" r="14" fill="#e6d19e" />
      <circle cx="300" cy="64" r="6" fill="#e6d19e" />
      <path d="M40 140c60-30 140-50 250-60" fill="none" stroke={INK} strokeOpacity=".35" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
      <g>
        {deer(250, 86, 1)}
        {deer(210, 96, 0.95)}
        {deer(172, 106, 0.9)}
        <path d="M230 92L130 116" stroke={INK} strokeWidth="1.6" />
        <path d="M96 112h50c-2 14-14 22-30 22H96c-10 0-14-10-8-16" fill={INK} />
        <path d="M88 136h64" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M100 112c0-10 6-14 12-14 4 0 8 4 8 10" fill={INK} />
        <circle cx="113" cy="94" r="5" fill={INK} />
        <path d="M120 100c8-6 16-8 22-8l-8 14z" fill={INK} />
      </g>
      {[
        [40, 40],
        [90, 22],
        [150, 50],
        [380, 30],
        [400, 120],
        [20, 110],
        [200, 30],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={`M${x} ${y - 6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z`}
          fill={GOLD}
        />
      ))}
    </svg>
  );
}

export function Santa({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden>
      {/* sack */}
      <path d="M140 120c26-6 46 20 40 56-4 22-30 30-50 22z" fill={BROWN} {...line} />
      <path d="M140 122c-4-10 2-20 10-18" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <rect x="150" y="96" width="22" height="20" rx="2" fill={PINE} {...line} strokeWidth={3} transform="rotate(-10 161 106)" />
      <path d="M161 96v20" stroke={GOLD} strokeWidth="4" transform="rotate(-10 161 106)" />
      {/* legs + boots */}
      <rect x="70" y="176" width="22" height="26" fill={RED} {...line} />
      <rect x="104" y="176" width="22" height="26" fill={RED} {...line} />
      <path d="M62 200h32v14H58c-4 0-4-10 4-14zM102 200h32c8 4 8 14 4 14h-36z" fill={INK} />
      {/* body */}
      <path d="M58 106c0-22 18-34 40-34s40 12 40 34l8 70H50z" fill={RED} {...line} />
      <rect x="90" y="96" width="16" height="80" fill={CREAM} {...line} strokeWidth={3} />
      <rect x="48" y="146" width="100" height="16" rx="3" fill={INK} />
      <rect x="86" y="144" width="24" height="20" rx="3" fill={GOLD} {...line} strokeWidth={3} />
      <rect x="93" y="150" width="10" height="8" fill={INK} />
      <path d="M50 172h96" stroke={CREAM} strokeWidth="10" strokeLinecap="round" />
      <path d="M50 172h96" stroke={INK} strokeWidth="2" strokeOpacity=".25" />
      {/* arms */}
      <path d="M60 108c-16 8-22 26-20 40" fill="none" stroke={INK} strokeWidth="20" strokeLinecap="round" />
      <path d="M60 108c-16 8-22 26-20 40" fill="none" stroke={RED} strokeWidth="13" strokeLinecap="round" />
      <circle cx="40" cy="150" r="9" fill={INK} />
      <path d="M136 108c14 4 20 12 22 20" fill="none" stroke={INK} strokeWidth="20" strokeLinecap="round" />
      <path d="M136 108c14 4 20 12 22 20" fill="none" stroke={RED} strokeWidth="13" strokeLinecap="round" />
      <circle cx="158" cy="128" r="9" fill={INK} />
      {/* head */}
      <circle cx="98" cy="60" r="24" fill="#f3c9a6" {...line} />
      <path d="M68 62c0 30 14 50 30 50s30-20 30-50c-6 6-14 8-20 4-4 6-16 6-20 0-6 4-14 2-20-4z" fill={CREAM} {...line} />
      <path d="M84 72c6-6 12-6 14-2 2-4 8-4 14 2-6 6-22 6-28 0z" fill={CREAM} {...line} strokeWidth={3} />
      <circle cx="98" cy="66" r="5.5" fill="#e48b7a" {...line} strokeWidth={2.5} />
      <circle cx="88" cy="56" r="3" fill={INK} />
      <circle cx="108" cy="56" r="3" fill={INK} />
      <path d="M82 50c4-3 8-3 11 0M103 50c3-3 7-3 11 0" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
      {/* hat */}
      <path d="M72 44c2-26 26-36 46-30 14 4 24 16 28 28l-6 4c-4-8-10-12-16-12l-4 10z" fill={RED} {...line} />
      <circle cx="146" cy="46" r="9" fill={CREAM} {...line} strokeWidth={3} />
      <rect x="68" y="36" width="62" height="14" rx="7" fill={CREAM} {...line} />
    </svg>
  );
}

export function Snowman({ className = "" }: P) {
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden>
      <ellipse cx="100" cy="206" rx="78" ry="10" fill={SKY} />
      {/* stick arms */}
      <path d="M58 116L18 92M30 99l-10-14M34 102l-14 2" fill="none" stroke={BROWN} strokeWidth="5" strokeLinecap="round" />
      <path d="M142 116l40-30M170 95l4-16M166 98l16 0" fill="none" stroke={BROWN} strokeWidth="5" strokeLinecap="round" />
      {/* body */}
      <circle cx="100" cy="164" r="44" fill={CREAM} {...line} />
      <circle cx="100" cy="110" r="32" fill={CREAM} {...line} />
      <path d="M70 176a34 34 0 0 0 26 26M76 120a24 24 0 0 0 16 18" fill="none" stroke={SKY} strokeWidth="6" strokeLinecap="round" />
      {[104, 120, 158, 176].map((y) => (
        <circle key={y} cx="100" cy={y} r="4.5" fill={INK} />
      ))}
      {/* head */}
      <circle cx="100" cy="62" r="26" fill={CREAM} {...line} />
      <circle cx="91" cy="58" r="3.5" fill={INK} />
      <circle cx="110" cy="58" r="3.5" fill={INK} />
      <path d="M100 64l26 6-26 4z" fill="#e8892f" {...line} strokeWidth={2.5} />
      {[86, 93, 100, 107].map((x, i) => (
        <circle key={x} cx={x} cy={i === 0 || i === 3 ? 76 : 79} r="2.2" fill={INK} />
      ))}
      {/* scarf */}
      <path d="M74 82c14 10 38 10 52 0l2 12c-16 10-40 10-56 0z" fill={RED} {...line} />
      <path d="M112 90l8 34-14 2-6-32z" fill={RED} {...line} />
      <path d="M108 112l13-2M110 120l12-2" stroke={CREAM} strokeWidth="3" />
      <path d="M84 88v8M96 90v8M108 90v8" stroke={CREAM} strokeWidth="3" />
      {/* top hat */}
      <rect x="70" y="36" width="60" height="9" rx="3" fill={INK} />
      <rect x="80" y="6" width="40" height="34" rx="3" fill={INK} />
      <rect x="80" y="28" width="40" height="8" fill={RED} />
      <path d="M112 26c6-8 16-6 14 2-6 0-10 2-14-2z" fill={PINE} {...line} strokeWidth={2} />
      <circle cx="112" cy="30" r="3.5" fill={RED} {...line} strokeWidth={1.5} />
    </svg>
  );
}

export const ILLUSTRATIONS = {
  mug: CocoaMug,
  popcorn: PopcornBucket,
  stocking: Stocking,
  gifts: GiftStack,
  globe: SnowGlobe,
  tv: VintageTV,
  wreath: Wreath,
  gingerbread: Gingerbread,
  book: OpenBook,
  calendar: WallCalendar,
  star: StarTopper,
  sleigh: SleighMoon,
  santa: Santa,
  snowman: Snowman,
};
export type IllustrationName = keyof typeof ILLUSTRATIONS;

export function Illustration({ name, className = "" }: { name: IllustrationName; className?: string }) {
  const C = ILLUSTRATIONS[name];
  return <C className={className} />;
}
