import React from 'react';
import { useNavigate } from 'react-router-dom';

interface FeatureCardsSectionProps {
  role: 'customer' | 'associate' | 'admin';
  setRole: (role: 'customer' | 'associate' | 'admin') => void;
  handleNavbarPointerDown: () => void;
  handleNavbarPointerUpOrLeave: () => void;
  handleNavbarClick: () => void;
}

export const FeatureCardsSection: React.FC<FeatureCardsSectionProps> = ({
  role,
  setRole,
  handleNavbarPointerDown,
  handleNavbarPointerUpOrLeave,
  handleNavbarClick,
}) => {
  const navigate = useNavigate();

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

        {/* Tarjeta 3: Todo incluido */}
        <article className="title-group title-group--editorial">
          <div className="editorial-header">
            <h2 className="section-title">
              <span className="word-blue">Todo</span>
              <br />
              incluido
            </h2>
            <div className="editorial-stat editorial-stat--centered" aria-label="3 en 1">
              <span className="editorial-stat-value editorial-stat-value--compact">3 en 1</span>
            </div>
          </div>
          <p className="subtitle-desc">
            Tu ropa regresa lavada, seca y doblada, lista para usar.
          </p>
        </article>
      </section>
    </div>
  );
};
