import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface FeatureCardsSectionProps {
  role: 'customer' | 'associate' | 'admin';
  setRole: (role: 'customer' | 'associate' | 'admin') => void;
  handleNavbarPointerDown: () => void;
  handleNavbarPointerUpOrLeave: () => void;
  handleNavbarClick: () => void;
}

const WavyArrowConnector: React.FC<{
  lineRef: React.RefObject<SVGPathElement | null>;
  headRef: React.RefObject<SVGPathElement | null>;
}> = ({ lineRef, headRef }) => (
  <div className="card-connector" aria-hidden="true">
    <svg width="84" height="189" viewBox="0 0 84 189" fill="none">
      <path
        ref={lineRef}
        stroke="#0A0F23"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        ref={headRef}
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
  const introLineRef = useRef<SVGPathElement>(null);
  const introHeadRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const arrows = [
      { line: introLineRef.current, head: introHeadRef.current },
    ].filter((a): a is { line: SVGPathElement; head: SVGPathElement } => Boolean(a.line && a.head));

    if (arrows.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let phase = 0;
    let last: number | null = null;
    let rafId = 0;

    const smoothstep = (a: number, b: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };

    const tipY = 174;
    const headD =
      'M 30.5 ' + (tipY - 12.5).toFixed(2) + ' L 42 ' + tipY.toFixed(2) + ' L 53.5 ' + (tipY - 12.5).toFixed(2);

    const drawFrame = () => {
      let d = '';
      for (let i = 0; i <= 90; i++) {
        const u = i / 90;
        const y = 12 + u * 158;
        const env = smoothstep(0, 0.06, u) * (1 - smoothstep(0.88, 1, u));
        const x = 42 + 4 * env * Math.sin(u * 4.4 * Math.PI * 2 - phase * 3.2);
        d += (i === 0 ? 'M ' : ' L ') + x.toFixed(2) + ' ' + y.toFixed(2);
      }
      for (const arrow of arrows) {
        arrow.line.setAttribute('d', d);
        arrow.head.setAttribute('d', headD);
      }
    };

    if (prefersReducedMotion) {
      drawFrame();
      return;
    }

    const animate = (ts: number) => {
      if (last === null) last = ts;
      phase += Math.min((ts - last) / 1000, 0.05) * 2.5;
      last = ts;
      drawFrame();
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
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
              className="text-xs font-semibold px-3.5 py-0.5 rounded-full bg-slate-200/80 hover:bg-slate-200 uppercase tracking-wider text-slate-700 transition-all duration-200 cursor-pointer"
            >
              Salir
            </button>
          </div>
        )}
      </header>

      <section className="section-colecciones">
        {/* Título editorial introductorio antes de las tarjetas */}
        <div className="section-intro">
          <p className="section-intro-kicker">Olvídate de tender y doblar</p>
          <h2 className="section-intro-title">
            Te la entregamos
            <br />
            lista para guardar
          </h2>
        </div>

        {/* Flecha ondulada animada que conecta el título con la tarjeta Sin pagar de más */}
        <WavyArrowConnector lineRef={introLineRef} headRef={introHeadRef} />

        {/* Tarjeta 1: Precio único */}
        <article className="title-group title-group--editorial">
          <div className="editorial-header">
            <h2 className="section-title">
              <span className="word-blue">Sin sorpresas</span>
              <br />
              en el precio
            </h2>
            <div className="editorial-stat" aria-label="95 pesos por carga">
              <span className="editorial-stat-value">
                <span className="editorial-stat-currency">$</span>95
              </span>
              <span className="editorial-stat-caption">por carga</span>
            </div>
          </div>
          <p className="subtitle-desc">
            Desde antes ya sabes cuánto vas a pagar. Si cabe en el cesto, cuesta lo mismo.
          </p>
        </article>

        {/* Tarjeta 2: Entrega */}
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
          <p className="subtitle-desc">Agendas desde tu celular, con recolección y entrega a domicilio gratis.</p>
        </article>
      </section>
    </div>
  );
};
