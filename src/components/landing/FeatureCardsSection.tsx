import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface FeatureCardsSectionProps {
  role: 'customer' | 'associate' | 'admin';
  setRole: (role: 'customer' | 'associate' | 'admin') => void;
  handleNavbarPointerDown: () => void;
  handleNavbarPointerUpOrLeave: () => void;
  handleNavbarClick: () => void;
}

const ARROW_TIP_Y = 98;
const ARROW_HEAD_D = `M 30.5 ${(ARROW_TIP_Y - 12.5).toFixed(2)} L 42 ${ARROW_TIP_Y.toFixed(2)} L 53.5 ${(ARROW_TIP_Y - 12.5).toFixed(2)}`;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Precompute invariant geometry samples for the 64-segment wavy connector
const WAVE_SAMPLES = Array.from({ length: 65 }, (_, i) => {
  const u = i / 64;
  return {
    prefix: i === 0 ? 'M ' : ' L ',
    yStr: ' ' + (10 + u * 84).toFixed(2),
    amp: 4 * smoothstep(0, 0.08, u) * (1 - smoothstep(0.84, 1, u)),
    baseAngle: u * 2.4 * Math.PI * 2,
  };
});

const WavyArrowConnector: React.FC<{
  containerRef: React.RefObject<HTMLDivElement | null>;
  lineRef: React.RefObject<SVGPathElement | null>;
}> = ({ containerRef, lineRef }) => (
  <div ref={containerRef} className="card-connector" aria-hidden="true">
    <svg width="84" height="110" viewBox="0 0 84 110" fill="none">
      <path
        ref={lineRef}
        stroke="#0A0F23"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={ARROW_HEAD_D}
        stroke="#0A0F23"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const FeatureCardsSection: React.FC<FeatureCardsSectionProps> = ({
  role,
  setRole,
  handleNavbarPointerDown,
  handleNavbarPointerUpOrLeave,
  handleNavbarClick,
}) => {
  const navigate = useNavigate();
  const connectorRef = useRef<HTMLDivElement>(null);
  const introLineRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const lineEl = introLineRef.current;
    const containerEl = connectorRef.current;
    if (!lineEl || !containerEl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let phase = 0;
    let last: number | null = null;
    let rafId = 0;
    let isInView = false;
    let isTabVisible = !document.hidden;

    const drawFrame = () => {
      const phaseShift = phase * 3.2;
      let d = '';
      for (let i = 0; i < WAVE_SAMPLES.length; i++) {
        const s = WAVE_SAMPLES[i];
        const x = 42 + s.amp * Math.sin(s.baseAngle - phaseShift);
        d += s.prefix + x.toFixed(2) + s.yStr;
      }
      lineEl.setAttribute('d', d);
    };

    // Draw initial frame immediately so SSR/first paint has the wave path
    drawFrame();
    if (prefersReducedMotion) return;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      last = null;
    };

    const animate = (ts: number) => {
      if (last === null) last = ts;
      phase += Math.min((ts - last) / 1000, 0.05) * 2.5;
      last = ts;
      drawFrame();
      rafId = requestAnimationFrame(animate);
    };

    const syncLoop = () => {
      if (isInView && isTabVisible) {
        if (!rafId) rafId = requestAnimationFrame(animate);
      } else {
        stopLoop();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { rootMargin: '80px 0px' }
    );
    observer.observe(containerEl);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div id="content-stack-wrapper">
      <header
        className="header-2 select-none cursor-pointer flex items-center justify-center"
        style={{ WebkitTouchCallout: 'none' }}
        onPointerDown={handleNavbarPointerDown}
        onPointerUp={handleNavbarPointerUpOrLeave}
        onPointerLeave={handleNavbarPointerUpOrLeave}
        onPointerCancel={handleNavbarPointerUpOrLeave}
        onClick={handleNavbarClick}
        onContextMenu={(e) => e.preventDefault()}
      >
        {(role === 'associate' || role === 'admin') && (
          <div className="max-w-sm w-full mx-auto px-4 h-full relative flex items-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRole('customer');
                navigate('/');
              }}
              className="text-xs font-semibold px-3.5 py-0.5 rounded-full bg-slate-200/80 uppercase tracking-wider text-slate-700 transition-all duration-200 cursor-pointer"
            >
              Salir
            </button>
          </div>
        )}
      </header>

      <section className="section-colecciones">
        {/* Tarjeta 1: Entrega */}
        <article className="title-group title-group--editorial">
          <div className="editorial-header">
            <h2 className="section-title">
              <span className="word-blue">Sin salir</span>
              <br />
              de casa
            </h2>
            <div className="editorial-stat" aria-label="0 pesos de envío">
              <span className="editorial-stat-value">
                <span className="editorial-stat-currency">$</span>0
              </span>
              <span className="editorial-stat-caption">de envío</span>
            </div>
          </div>
          <p className="subtitle-desc">Pides desde tu celular, con recolección y entrega a domicilio gratis.</p>
        </article>

        {/* Flecha ondulada animada que conecta la Tarjeta 1 con la Tarjeta 2 */}
        <WavyArrowConnector containerRef={connectorRef} lineRef={introLineRef} />

        {/* Tarjeta 2: Precio único */}
        <article className="title-group title-group--editorial">
          <div className="editorial-header">
            <h2 className="section-title">
              <span className="word-blue">Sin pagar</span>
              <br />
              de más
            </h2>
            <div className="editorial-stat" aria-label="95 pesos por cesto">
              <span className="editorial-stat-value">
                <span className="editorial-stat-currency">$</span>95
              </span>
              <span className="editorial-stat-caption">por cesto</span>
            </div>
          </div>
          <p className="subtitle-desc">
            No cobramos por kilo. Si cabe en el cesto, el precio es el mismo.
          </p>
        </article>
      </section>
    </div>
  );
};
