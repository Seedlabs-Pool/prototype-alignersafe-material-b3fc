import React, { useState } from 'react';

interface MaterialData {
  name: string;
  release: number[];
  cumulative: number[];
  bpa: string;
  class: string;
  advisory: string;
  color: string;
}

const DATA: Record<string, MaterialData> = {
  thermoformed: {
    name: 'Thermoformed PETG',
    release: [0, 0.4, 1.1, 1.4, 1.6, 1.8, 1.9],
    cumulative: [0, 0.2, 1.2, 4.5, 10, 22, 38],
    bpa: 'Not Detected',
    class: 'Class A — Minimal Burst',
    advisory:
      'Standard biocompatibility profile. Suitable for long-term wear without additional rinse protocols.',
    color: '#047857',
  },
  '3dprinted': {
    name: '3D-Printed Resin',
    release: [0, 4.5, 9.2, 9.8, 10.1, 10.4, 10.6],
    cumulative: [0, 2.8, 14, 32, 62, 108, 168],
    bpa: 'Not Detected',
    class: 'Class C — Elevated Initial Release',
    advisory:
      'High 24-hour leachable load from residual monomers. Recommend rinse protocol for sensitive patients.',
    color: '#B45309',
  },
  shapememory: {
    name: 'Shape-Memory Polymer',
    release: [0, 3.2, 6.8, 8.2, 9.5, 10.8, 12.0],
    cumulative: [0, 2.0, 10, 25, 50, 88, 135],
    bpa: 'Trace BPS Analog',
    class: 'Class B — Moderate Sustained Release',
    advisory:
      'Monitor cumulative exposure beyond 90 days. Consider mid-treatment material review.',
    color: '#7C3AED',
  },
};

const TIMEPOINTS = ['0h', '6h', '24h', '7d', '30d', '90d', '180d'];

const PADDING = { top: 20, right: 40, bottom: 40, left: 60 };
const VB_W = 800;
const VB_H = 340;
const CHART_W = VB_W - PADDING.left - PADDING.right;
const CHART_H = VB_H - PADDING.top - PADDING.bottom;

function getPath(values: number[], yMax: number) {
  const stepX = CHART_W / (values.length - 1);
  return values
    .map((v, i) => {
      const x = PADDING.left + i * stepX;
      const y = PADDING.top + CHART_H - (v / yMax) * CHART_H;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

function getAreaPath(values: number[], yMax: number) {
  const stepX = CHART_W / (values.length - 1);
  let line = '';
  values.forEach((v, i) => {
    const x = PADDING.left + i * stepX;
    const y = PADDING.top + CHART_H - (v / yMax) * CHART_H;
    line += `${i === 0 ? 'M' : 'L'} ${x} ${y} `;
  });
  const endX = PADDING.left + (values.length - 1) * stepX;
  const startX = PADDING.left;
  const baseY = PADDING.top + CHART_H;
  return `${line}L ${endX} ${baseY} L ${startX} ${baseY} Z`;
}

function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path
        d="M16 2.5L27.5 8.25V15.5C27.5 22 22 28 16 29C10 28 4.5 22 4.5 15.5V8.25L16 2.5Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 13C12.5 11 14 9.5 16 9.5C18 9.5 19.5 11 19.5 13C19.5 15 19 17 19 19C19 21 17.5 22.5 16 22.5C14.5 22.5 13 21 13 19C13 17 12.5 15 12.5 13Z"
        fill="currentColor"
      />
    </svg>
  );
}

function FlaskIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3L9 10C9 12 8 13 6 15C4 17 4 19 4 21L20 21C20 19 20 17 18 15C16 13 15 12 15 10L15 3" />
      <path d="M8 3L16 3" />
      <path d="M12 14L12 18" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 20L4 20L6 8L8 18L10 6L12 16L14 10L16 20L18 14L20 20L22 20" />
      <path d="M2 20L22 20" />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2L6 2C5 2 4 3 4 4L4 20C4 21 5 22 6 22L18 22C19 22 20 21 20 20L20 8L14 2Z" />
      <path d="M14 2L14 8L20 8" />
      <path d="M8 12L16 12" />
      <path d="M8 16L12 16" />
      <path d="M16 16L18 16" />
    </svg>
  );
}

export default function App() {
  const [material, setMaterial] = useState<string>('thermoformed');
  const [mode, setMode] = useState<'release' | 'cumulative'>('release');

  const active = DATA[material];
  const yMax = mode === 'release' ? 14 : 200;

  const scrollToDemo = () => {
    const el = document.getElementById('demo');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      style={{
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: 'var(--text)',
        background: 'var(--bg)',
        minHeight: '100vh',
        lineHeight: 1.6,
      }}
    >
      <style>{`
        :root {
          --primary: #0F4C81;
          --primary-dark: #0A3358;
          --secondary: #0D9488;
          --bg: #F0F4F8;
          --surface: #FFFFFF;
          --text: #0F172A;
          --text-muted: #475569;
          --border: #CBD5E1;
          --safe: #047857;
          --caution: #B45309;
          --elevated: #7C3AED;
        }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        h1, h2, h3, p { margin: 0; }
        button {
          font-family: inherit;
          cursor: pointer;
        }
        .container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .section {
          padding: 64px 24px;
        }
        .card {
          background: var(--surface);
          border-radius: 16px;
          padding: 24px;
          border: 1px solid var(--border);
        }
        .grid-3 {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 24px;
        }
        @media (max-width: 480px) {
          .section { padding: 48px 16px; }
          .container { padding: 0 16px; }
        }
      `}</style>

      <header
        style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 16,
            paddingBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ color: 'var(--primary)' }}>
              <Logo size={36} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)', lineHeight: 1.2 }}>
                AlignerSafe
              </div>
              <div style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.2 }}>
                Certified leachable screening for dental devices
              </div>
            </div>
          </div>
          <button
            onClick={scrollToDemo}
            style={{
              background: 'var(--primary)',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '10px 20px',
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            Explore
          </button>
        </div>
      </header>

      <main>
        <section
          className="section"
          style={{
            textAlign: 'center',
            paddingTop: 80,
            paddingBottom: 80,
          }}
        >
          <div className="container">
            <h1
              style={{
                fontSize: 'clamp(2.2rem, 5vw, 3.2rem)',
                fontWeight: 800,
                color: 'var(--primary)',
                lineHeight: 1.15,
                marginBottom: 16,
              }}
            >
              AlignerSafe
            </h1>
            <p
              style={{
                fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
                color: 'var(--text-muted)',
                maxWidth: 680,
                margin: '0 auto 32px',
                lineHeight: 1.5,
              }}
            >
              Standardized leachable screening and wear-exposure labeling for next-generation aligner materials.
            </p>
            <button
              data-cta="primary"
              onClick={scrollToDemo}
              style={{
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '16px 32px',
                fontSize: 17,
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(15, 76, 129, 0.25)',
              }}
            >
              Screen a Material
            </button>
          </div>
        </section>

        <section id="demo" className="section" style={{ background: 'var(--surface)' }}>
          <div className="container">
            <div style={{ marginBottom: 32 }}>
              <h2
                style={{
                  fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                  fontWeight: 700,
                  color: 'var(--primary)',
                  marginBottom: 8,
                }}
              >
                Interactive Exposure Comparator
              </h2>
              <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 720 }}>
                Compare artificial-saliva extraction profiles across thermoformed, 3D-printed, and shape-memory polymers. Toggle between acute release and cumulative treatment exposure.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 24,
                alignItems: 'flex-start',
              }}
            >
              <div style={{ flex: '2 1 320px', minWidth: 280 }}>
                <div
                  className="card"
                  style={{ marginBottom: 16 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 12,
                      marginBottom: 20,
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flex: 1 }}>
                      {Object.entries(DATA).map(([key, val]) => {
                        const selected = material === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setMaterial(key)}
                            style={{
                              background: selected ? val.color : 'transparent',
                              color: selected ? '#fff' : 'var(--text)',
                              border: `2px solid ${val.color}`,
                              borderRadius: 999,
                              padding: '8px 16px',
                              fontSize: 15,
                              fontWeight: 600,
                              opacity: selected ? 1 : 0.9,
                            }}
                          >
                            {val.name}
                          </button>
                        );
                      })}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        background: 'var(--bg)',
                        borderRadius: 8,
                        padding: 4,
                        gap: 4,
                      }}
                    >
                      <button
                        onClick={() => setMode('release')}
                        style={{
                          background: mode === 'release' ? 'var(--surface)' : 'transparent',
                          color: 'var(--text)',
                          border: 'none',
                          borderRadius: 6,
                          padding: '8px 14px',
                          fontSize: 14,
                          fontWeight: mode === 'release' ? 700 : 500,
                          boxShadow: mode === 'release' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                        }}
                      >
                        Release Rate
                      </button>
                      <button
                        onClick={() => setMode('cumulative')}
                        style={{
                          background: mode === 'cumulative' ? 'var(--surface)' : 'transparent',
                          color: 'var(--text)',
                          border: 'none',
                          borderRadius: 6,
                          padding: '8px 14px',
                          fontSize: 14,
                          fontWeight: mode === 'cumulative' ? 700 : 500,
                          boxShadow: mode === 'cumulative' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                        }}
                      >
                        Cumulative
                      </button>
                    </div>
                  </div>

                  <div style={{ width: '100%', overflowX: 'auto' }}>
                    <svg
                      viewBox={`0 0 ${VB_W} ${VB_H}`}
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                      role="img"
                      aria-label={`${mode === 'release' ? 'Release rate' : 'Cumulative exposure'} chart for aligner materials`}
                    >
                      <defs>
                        <linearGradient id="grad-thermoformed" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={DATA.thermoformed.color} stopOpacity="0.25" />
                          <stop offset="100%" stopColor={DATA.thermoformed.color} stopOpacity="0.02" />
                        </linearGradient>
                        <linearGradient id="grad-3dprinted" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={DATA['3dprinted'].color} stopOpacity="0.25" />
                          <stop offset="100%" stopColor={DATA['3dprinted'].color} stopOpacity="0.02" />
                        </linearGradient>
                        <linearGradient id="grad-shapememory" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={DATA.shapememory.color} stopOpacity="0.25" />
                          <stop offset="100%" stopColor={DATA.shapememory.color} stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      {/* Grid lines */}
                      {Array.from({ length: 5 }).map((_, i) => {
                        const y = PADDING.top + (CHART_H / 4) * i;
                        return (
                          <line
                            key={`h-${i}`}
                            x1={PADDING.left}
                            y1={y}
                            x2={VB_W - PADDING.right}
                            y2={y}
                            stroke="var(--border)"
                            strokeWidth={1}
                            strokeDasharray="4 4"
                          />
                        );
                      })}
                      {TIMEPOINTS.map((_, i) => {
                        const x = PADDING.left + (CHART_W / (TIMEPOINTS.length - 1)) * i;
                        return (
                          <line
                            key={`v-${i}`}
                            x1={x}
                            y1={PADDING.top}
                            x2={x}
                            y2={PADDING.top + CHART_H}
                            stroke="var(--border)"
                            strokeWidth={1}
                            opacity={0.5}
                          />
                        );
                      })}

                      {/* Axes */}
                      <line
                        x1={PADDING.left}
                        y1={PADDING.top + CHART_H}
                        x2={VB_W - PADDING.right}
                        y2={PADDING.top + CHART_H}
                        stroke="var(--text-muted)"
                        strokeWidth={1.5}
                      />
                      <line
                        x1={PADDING.left}
                        y1={PADDING.top}
                        x2={PADDING.left}
                        y2={PADDING.top + CHART_H}
                        stroke="var(--text-muted)"
                        strokeWidth={1.5}
                      />

                      {/* Y labels */}
                      {Array.from({ length: 5 }).map((_, i) => {
                        const val = (yMax / 4) * (4 - i);
                        const y = PADDING.top + (CHART_H / 4) * i;
                        return (
                          <text
                            key={`yl-${i}`}
                            x={PADDING.left - 10}
                            y={y + 4}
                            textAnchor="end"
                            fontSize={12}
                            fill="var(--text-muted)"
                          >
                            {mode === 'release' ? val.toFixed(1) : Math.round(val)}
                          </text>
                        );
                      })}

                      {/* X labels */}
                      {TIMEPOINTS.map((t, i) => {
                        const x = PADDING.left + (CHART_W / (TIMEPOINTS.length - 1)) * i;
                        return (
                          <text
                            key={`xl-${i}`}
                            x={x}
                            y={VB_H - 10}
                            textAnchor="middle"
                            fontSize={12}
                            fill="var(--text-muted)"
                          >
                            {t}
                          </text>
                        );
                      })}

                      {/* Unit label */}
                      <text
                        x={PADDING.left}
                        y={PADDING.top - 6}
                        textAnchor="start"
                        fontSize={12}
                        fill="var(--text-muted)"
                        fontWeight={600}
                      >
                        {mode === 'release' ? 'µg/cm² (instantaneous)' : 'µg/cm² (cumulative)'}
                      </text>

                      {/* Areas for selected material */}
                      {material === 'thermoformed' && (
                        <path
                          d={getAreaPath(DATA.thermoformed[mode], yMax)}
                          fill="url(#grad-thermoformed)"
                        />
                      )}
                      {material === '3dprinted' && (
                        <path
                          d={getAreaPath(DATA['3dprinted'][mode], yMax)}
                          fill="url(#grad-3dprinted)"
                        />
                      )}
                      {material === 'shapememory' && (
                        <path
                          d={getAreaPath(DATA.shapememory[mode], yMax)}
                          fill="url(#grad-shapememory)"
                        />
                      )}

                      {/* Lines for all materials */}
                      <path
                        d={getPath(DATA.thermoformed[mode], yMax)}
                        fill="none"
                        stroke={DATA.thermoformed.color}
                        strokeWidth={material === 'thermoformed' ? 3 : 1.5}
                        opacity={material === 'thermoformed' ? 1 : 0.35}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={getPath(DATA['3dprinted'][mode], yMax)}
                        fill="none"
                        stroke={DATA['3dprinted'].color}
                        strokeWidth={material === '3dprinted' ? 3 : 1.5}
                        opacity={material === '3dprinted' ? 1 : 0.35}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={getPath(DATA.shapememory[mode], yMax)}
                        fill="none"
                        stroke={DATA.shapememory.color}
                        strokeWidth={material === 'shapememory' ? 3 : 1.5}
                        opacity={material === 'shapememory' ? 1 : 0.35}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Dots for selected */}
                      {active[mode].map((v, i) => {
                        const x = PADDING.left + (CHART_W / (TIMEPOINTS.length - 1)) * i;
                        const y = PADDING.top + CHART_H - (v / yMax) * CHART_H;
                        return (
                          <circle
                            key={`dot-${i}`}
                            cx={x}
                            cy={y}
                            r={4}
                            fill={active.color}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        );
                      })}
                    </svg>
                  </div>

                  {/* Legend */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 20,
                      marginTop: 12,
                      justifyContent: 'center',
                    }}
                  >
                    {Object.entries(DATA).map(([key, val]) => (
                      <div
                        key={key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 14,
                          fontWeight: material === key ? 700 : 500,
                          color: material === key ? val.color : 'var(--text-muted)',
                        }}
                      >
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: val.color,
                            display: 'inline-block',
                            opacity: material === key ? 1 : 0.5,
                          }}
                        />
                        {val.name}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <div className="card" style={{ flex: '1 1 140px' }}>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      24h Peak Load
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: active.color }}>
                      {active.release[2]}
                      <span style={{ fontSize: 15, fontWeight: 600, marginLeft: 4 }}>µg/cm²</span>
                    </div>
                  </div>
                  <div className="card" style={{ flex: '1 1 140px' }}>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      180d Cumulative
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>
                      {active.cumulative[6]}
                      <span style={{ fontSize: 15, fontWeight: 600, marginLeft: 4 }}>µg/cm²</span>
                    </div>
                  </div>
                  <div className="card" style={{ flex: '1 1 140px' }}>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      BPA / BPS
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color:
                          active.bpa === 'Not Detected' ? 'var(--safe)' : 'var(--caution)',
                      }}
                    >
                      {active.bpa}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ flex: '1 1 280px', minWidth: 260 }}>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div
                    style={{
                      background: 'var(--primary)',
                      color: '#fff',
                      padding: '20px 24px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <Logo size={24} />
                    <span style={{ fontWeight: 700, fontSize: 16 }}>AlignerSafe Exposure Label</span>
                  </div>
                  <div style={{ padding: 24 }}>
                    <div style={{ marginBottom: 20 }}>
                      <div
                        style={{
                          fontSize: 12,
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                          fontWeight: 600,
                        }}
                      >
                        Material
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 20, color: 'var(--text)' }}>
                        {active.name}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gap: 14,
                        marginBottom: 20,
                        paddingBottom: 20,
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 15, color: 'var(--text-muted)' }}>24h Leachable Load</span>
                        <span style={{ fontWeight: 700, fontSize: 16, color: active.color }}>
                          {active.release[2]} µg/cm²
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 15, color: 'var(--text-muted)' }}>180d Cumulative</span>
                        <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)' }}>
                          {active.cumulative[6]} µg/cm²
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 15, color: 'var(--text-muted)' }}>BPA / BPS</span>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: 16,
                            color: active.bpa === 'Not Detected' ? 'var(--safe)' : 'var(--caution)',
                          }}
                        >
                          {active.bpa}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 15, color: 'var(--text-muted)' }}>Test Method</span>
                        <span style={{ fontWeight: 500, fontSize: 14, color: 'var(--text)', textAlign: 'right' }}>
                          ISO 10993-12 Saliva / GC-MS
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        background: '#F8FAFC',
                        borderRadius: 10,
                        padding: 16,
                        borderLeft: `4px solid ${active.color}`,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          marginBottom: 6,
                          color: active.color,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {active.class}
                      </div>
                      <div style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {active.advisory}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ background: 'var(--bg)' }}>
          <div className="container">
            <h2
              style={{
                fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                fontWeight: 700,
                color: 'var(--primary)',
                marginBottom: 8,
              }}
            >
              How AlignerSafe Works
            </h2>
            <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 720, marginBottom: 40 }}>
              From artificial-saliva extraction to clinician-facing safety labels, our protocol turns raw leachable data into actionable compliance and patient trust.
            </p>

            <div className="grid-3">
              <div className="card" style={{ textAlign: 'center' }}>
                <div style={{ color: 'var(--secondary)', marginBottom: 16, display: 'flex', justifyContent: 'center' }}>
                  <FlaskIcon />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
                  Extract
                </h3>
                <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  Artificial-saliva immersion at 37°C per ISO 10993-12. Time-resolved sampling captures the critical 24-hour burst and long-term plateau.
                </p>
              </div>

              <div className="card" style={{ textAlign: 'center' }}>
                <div style={{ color: 'var(--secondary)', marginBottom: 16, display: 'flex', justifyContent: 'center' }}>
                  <ChartIcon />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
                  Characterize
                </h3>
                <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  GC-MS profiling quantifies volatile and leachable organic fractions, including BPA, BPS analogs, residual monomers, and photoinitiator byproducts.
                </p>
              </div>

              <div className="card" style={{ textAlign: 'center' }}>
                <div style={{ color: 'var(--secondary)', marginBottom: 16, display: 'flex', justifyContent: 'center' }}>
                  <DocIcon />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: 'var(--text)' }}>
                  Model & Label
                </h3>
                <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  Cumulative exposure modeling across 6- to 24-month treatments produces a comparative safety label for regulators, clinicians, and patients.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ background: 'var(--surface)', textAlign: 'center' }}>
          <div className="container">
            <h2
              style={{
                fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                fontWeight: 700,
                color: 'var(--primary)',
                marginBottom: 12,
              }}
            >
              Ready to certify your material?
            </h2>
            <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 640, margin: '0 auto 28px', lineHeight: 1.55 }}>
              Join dental device manufacturers and notified bodies using AlignerSafe to standardize leachable screening and simplify regulatory submissions.
            </p>
            <button
              onClick={scrollToDemo}
              style={{
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '16px 32px',
                fontSize: 17,
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(15, 76, 129, 0.25)',
              }}
            >
              Request a Screening
            </button>
          </div>
        </section>
      </main>

      <footer style={{ background: 'var(--primary-dark)', color: '#CBD5E1', padding: '40px 24px' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ color: '#fff' }}>
              <Logo size={24} />
            </div>
            <span style={{ fontWeight: 700, color: '#fff', fontSize: 16 }}>AlignerSafe</span>
          </div>
          <p style={{ fontSize: 15, margin: 0 }}>
            © {new Date().getFullYear()} AlignerSafe. Built for dental device manufacturers and regulators.
          </p>
        </div>
      </footer>
    </div>
  );
}
