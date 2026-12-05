import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const WHATSAPP_URL =
  'https://wa.me/529212393938?text=' +
  encodeURIComponent('Hola, tengo una duda sobre las condiciones del servicio');

export default function ConditionsPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const scrollContainer = document.getElementById('app-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTop = 0;
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  const handleBack = () => {
    if (window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="w-full flex flex-col pb-8 font-geist text-[#0A0F23]">
      {/* Navegación superior */}
      <div className="mb-5">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0A0F23]/70 active:text-[#0A0F23] py-1 -ml-1 px-1 rounded-lg cursor-pointer transition-colors"
        >
          <svg
            className="w-4 h-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          <span>Volver</span>
        </button>
      </div>

      {/* Encabezado editorial */}
      <header className="mb-6">
        <span
          className="block text-[12px] font-semibold tracking-[-0.02em] text-[#0f55d8] mb-2"
          style={{ fontFamily: '"Unbounded", "Inter", sans-serif' }}
        >
          SOMOS
        </span>
        <h1 className="text-[28px] font-semibold tracking-[-0.035em] leading-[1.1] text-[#0A0F23]">
          Condiciones del servicio
        </h1>
      </header>

      {/* Tarjeta principal de condiciones */}
      <section
        aria-label="Detalle de condiciones"
        className="w-full rounded-[24px] bg-white border border-[#0A0F23]/[0.08] px-5 py-6 shadow-[0_12px_26px_-8px_rgba(42,30,18,0.08)] space-y-5"
      >
        <article>
          <h2 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#0A0F23] mb-1.5">
            1. Préstamo del cesto oficial
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[#0A0F23]/75">
            El cesto oficial es propiedad de SOMOS y se entrega en préstamo sin costo a clientes
            activos. Si decides pausar el servicio de forma definitiva, pasamos a recogerlo sin cargo.
            En caso de extravío o daño por mal uso, se aplicará el costo de reposición.
          </p>
        </article>

        <article className="pt-5 border-t border-[#0A0F23]/[0.08]">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#0A0F23] mb-1.5">
            2. Prendas incluidas
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[#0A0F23]/75">
            La tarifa fija por cesto incluye lavado, secado y doblado de ropa de uso diario que
            quepa en el cesto. No incluye servicio de tintorería, prendas de piel, calzado ni
            artículos que requieran lavado especializado.
          </p>
        </article>

        <article className="pt-5 border-t border-[#0A0F23]/[0.08]">
          <h2 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#0A0F23] mb-1.5">
            3. Recolección y entrega
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[#0A0F23]/75">
            La recolección y entrega a domicilio no tienen costo adicional dentro de nuestra zona de
            cobertura y se coordinan directamente por WhatsApp.
          </p>
        </article>
      </section>

      {/* Cierre de ayuda y regreso a portada */}
      <div className="mt-6 flex flex-col items-center text-center gap-3">
        <p className="text-[13.5px] text-[#0A0F23]/60">
          ¿Tienes alguna duda?{' '}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0A0F23] underline underline-offset-4 decoration-[#0A0F23]/30"
          >
            Escríbenos por WhatsApp
          </a>
        </p>

        <Link
          to="/"
          className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-[#0f55d8] py-3 text-[15px] font-semibold text-white active:scale-[0.99] transition-transform"
        >
          Pedir mi cesto
        </Link>
      </div>
    </div>
  );
}
