import Kiru from '@/components/kiru/Kiru';
import { GLYPHS } from '@/components/brand/glyphs';

/**
 * The four scenes on the About page's stage (./page.tsx), one per technique.
 * Each is a small SVG drawn on the server: Kiru, a few props, and CSS
 * keyframes that play once when the scene is shown (about-site.css, as-sc-).
 * A scene that isn't picked is `display: none`, so it costs nothing, and
 * picking it again plays it again. They are decoration: the words under the
 * stage say what each technique is.
 *
 * Every scene shares one 400 × 250 box. Kiru's body is centred at x = 100 of
 * his own 240-wide box, so a ninja `w` wide stands with his middle at
 * `x + w * 100 / 240`.
 */

const VIEW = '0 0 400 250';

/** Delay, as a CSS variable the keyframes read. */
const d = (s: number) => ({ '--d': `${s}s` }) as React.CSSProperties;

function Ground() {
  return <ellipse cx="200" cy="212" rx="168" ry="9" className="as-sc-ground" />;
}

/* ── MCP: tools, plugged in ─────────────────────────────────────────────── */

const TOOLS: { x: number; y: number; wire: string; icon: React.ReactNode }[] = [
  {
    // A database
    x: 34,
    y: 22,
    wire: 'M88 58 C132 74 152 124 180 158',
    icon: (
      <>
        <ellipse cx="27" cy="18" rx="12" ry="5" />
        <path d="M15 18v18a12 5 0 0 0 24 0V18" />
        <path d="M15 27a12 5 0 0 0 24 0" />
      </>
    ),
  },
  {
    // A browser
    x: 312,
    y: 22,
    wire: 'M312 58 C268 74 248 124 220 158',
    icon: (
      <>
        <rect x="13" y="16" width="28" height="22" rx="4" />
        <path d="M13 23h28" />
        <path d="M17.5 19.6h.1M21.5 19.6h.1" />
      </>
    ),
  },
  {
    // Code
    x: 20,
    y: 128,
    wire: 'M74 158 C108 164 138 170 172 172',
    icon: (
      <>
        <path d="M21 18l-8 9 8 9" />
        <path d="M33 18l8 9-8 9" />
        <path d="M29.5 16l-5 22" />
      </>
    ),
  },
  {
    // Email
    x: 326,
    y: 128,
    wire: 'M326 158 C292 164 262 170 228 172',
    icon: (
      <>
        <rect x="13" y="17" width="28" height="20" rx="4" />
        <path d="M14.5 19.5L27 29l12.5-9.5" />
      </>
    ),
  },
];

export function SceneMcp() {
  return (
    <svg viewBox={VIEW} className="as-sc" aria-hidden focusable="false">
      <Ground />
      {TOOLS.map((t, i) => (
        <g key={t.wire}>
          <path
            d={t.wire}
            pathLength={1}
            className="as-sc-wire"
            style={d(0.3 + i * 0.12)}
          />
          <path
            d={t.wire}
            pathLength={1}
            className="as-sc-pulse"
            style={d(1.1 + i * 0.45)}
          />
        </g>
      ))}
      {TOOLS.map((t, i) => (
        // The pop is on an inner group: a CSS transform animation would
        // replace the outer one's translate while it ran.
        <g key={t.wire} transform={`translate(${t.x} ${t.y})`}>
          <g className="as-sc-pop" style={d(i * 0.09)}>
            <rect width="54" height="54" rx="14" className="as-sc-tile" />
            <g className="as-sc-icon">{t.icon}</g>
          </g>
        </g>
      ))}
      <Kiru pose="idle" mood="happy" x={150} y={102} width={110} height={110} />
    </svg>
  );
}

/* ── Multi-agent orchestration: one plan, four ninjas ───────────────────── */

const CREW = [
  { pose: 'read', label: 'Plan', c: 56 },
  { pose: 'build', label: 'Build', c: 150 },
  { pose: 'game', label: 'Test', c: 244 },
  { pose: 'idle', label: 'Check', c: 338 },
] as const;

export function SceneAgents() {
  return (
    <svg viewBox={VIEW} className="as-sc" aria-hidden focusable="false">
      <Ground />
      {CREW.map((k, i) => (
        <path
          key={k.label}
          d={`M200 44 C200 76 ${k.c} 62 ${k.c} 100`}
          pathLength={1}
          className="as-sc-thread"
          style={d(0.75 + i * 0.08)}
        />
      ))}
      {/* The plan: one paper slip they all hang from. */}
      <g className="as-sc-drop" style={d(0.55)}>
        <rect
          x="150"
          y="14"
          width="100"
          height="30"
          rx="5"
          className="as-sc-slip"
        />
        <path
          d="M150 19a5 5 0 0 1 5-5h90a5 5 0 0 1 5 5v2H150z"
          className="as-sc-band"
        />
        <text x="200" y="37" className="as-sc-slip-t">
          ONE PLAN
        </text>
      </g>
      {/* The puff they step out of. */}
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={186 + i * 14}
          cy={150 - (i % 2) * 12}
          r="22"
          className="as-sc-puff"
          style={d(i * 0.05)}
        />
      ))}
      {CREW.map((k, i) => {
        // The hammer swings above his head, so `build` has a taller box.
        const tall = k.pose === 'build';
        const size = tall ? 96 : 88;
        return (
          <g
            key={k.label}
            className="as-sc-clone"
            style={
              {
                '--from': `${200 - k.c}px`,
                '--d': `${0.08 + i * 0.07}s`,
              } as React.CSSProperties
            }
          >
            <Kiru
              pose={k.pose}
              mood={k.pose === 'idle' ? 'focus' : undefined}
              x={k.c - (size * 100) / (tall ? 250 : 240)}
              y={tall ? 92 : 100}
              width={size}
              height={size}
            />
            <text x={k.c} y="226" className="as-sc-tag">
              {k.label.toUpperCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ── Skills: scrolls that unroll ────────────────────────────────────────── */

export function SceneSkills() {
  return (
    <svg viewBox={VIEW} className="as-sc" aria-hidden focusable="false">
      <Ground />
      {[40, 98, 156].map((y, i) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <rect
            x="206"
            y="4"
            width="152"
            height="32"
            rx="2"
            className="as-sc-paper as-sc-unroll"
            style={d(0.25 + i * 0.3)}
          />
          <path
            d={`M222 15h${[74, 92, 60][i]}M222 25h${[104, 66, 96][i]}`}
            className="as-sc-ink as-sc-fade"
            style={d(0.75 + i * 0.3)}
          />
          <g className="as-sc-pop" style={d(0.95 + i * 0.3)}>
            <circle cx="340" cy="20" r="9.5" className="as-sc-dot" />
            <path d="M335.4 20.2l3.2 3.3 6-7" className="as-sc-tick" />
          </g>
          <rect
            x="196"
            y="0"
            width="13"
            height="40"
            rx="6.5"
            className="as-sc-roll"
          />
          <rect
            x="355"
            y="0"
            width="13"
            height="40"
            rx="6.5"
            className="as-sc-roll as-sc-roll-r"
            style={d(0.25 + i * 0.3)}
          />
        </g>
      ))}
      <Kiru pose="read" x={36} y={66} width={140} height={140} />
    </svg>
  );
}

/* ── Review rounds: checked, then stamped ───────────────────────────────── */

const SEAL = GLYPHS.brush['検'].d;

export function SceneReview() {
  return (
    <svg viewBox={VIEW} className="as-sc" aria-hidden focusable="false">
      <Ground />
      <g className="as-sc-rise" style={d(0.05)}>
        <rect
          x="196"
          y="26"
          width="156"
          height="184"
          rx="9"
          className="as-sc-sheet"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <path
              d={`M238 ${56 + i * 26}h${[88, 64, 92, 52, 76][i]}`}
              className="as-sc-ink"
            />
            <path
              d={`M214 ${56 + i * 26}l4.2 4.4 7.6-9`}
              className="as-sc-check as-sc-pop"
              style={d(0.45 + i * 0.16)}
            />
          </g>
        ))}
      </g>
      <circle cx="318" cy="176" r="30" className="as-sc-ring" style={d(1.55)} />
      <g className="as-sc-stamp" style={d(1.4)}>
        <g transform="rotate(-9 318 176)">
          <rect
            x="294"
            y="152"
            width="48"
            height="48"
            rx="10"
            className="as-sc-seal"
          />
          <path
            d={SEAL}
            transform="translate(300 158) scale(0.036)"
            fill="#fff"
          />
        </g>
      </g>
      <Kiru pose="idle" mood="focus" x={32} y={72} width={136} height={136} />
    </svg>
  );
}
