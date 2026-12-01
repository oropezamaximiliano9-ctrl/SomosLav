import React, { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';

interface ConversionSectionsProps {
  onRequestBasket: () => void;
  onScrollToTop: () => void;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'pago',
    question: '¿Cuánto cuesta pedir el cesto y cuándo pago?',
    answer:
      'Pedir y recibir el cesto en tu domicilio es completamente gratis. Solo pagas los $95 cuando mandes a lavar tu cesto lleno, en efectivo o por transferencia.',
  },
  {
    id: 'entrega',
    question: '¿Cómo me entregan mi ropa y en cuánto tiempo?',
    answer:
      'Pasamos por tu cesto y en 24 horas te devolvemos tu ropa lavada, seca, doblada y lista para guardar en tu clóset.',
  },
  {
    id: 'ropa',
    question: '¿Qué tipo de ropa puedo meter en el cesto?',
    answer:
      'Toda tu ropa de uso diario: playeras, pantalones, camisas, ropa interior, calcetines, pijamas, ropa deportiva y toallas o sábanas ligeras. No incluye tintorería en seco ni edredones voluminosos.',
  },
  {
    id: 'plazos',
    question: '¿Qué pasa si hoy no tengo ropa sucia?',
    answer:
      'No pasa nada. Te dejamos el cesto en casa sin plazos forzados ni suscripciones; lo vas llenando durante la semana y nos avisas únicamente cuando quieras que pasemos por él.',
  },
  {
    id: 'cobertura',
    question: '¿En qué zonas tienen servicio a domicilio gratis?',
    answer:
      'Contamos con recolección y entrega sin costo en Coatzacoalcos. Al ingresar tu dirección verificamos cobertura exacta al momento.',
  },
];

export const ConversionSections: React.FC<ConversionSectionsProps> = ({
  onRequestBasket,
  onScrollToTop,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>('pago');

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="conversion-stack">
      {/* 1. Preguntas frecuentes — Acordeón limpio con divisores finos */}
      <section className="conv-section" aria-labelledby="faq-heading">
        <div className="conv-inner">
          <p className="conv-kicker">Dudas comunes</p>
          <h2 id="faq-heading" className="conv-heading">
            Preguntas <span className="word-blue">frecuentes</span>
          </h2>

          <div className="faq-list">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="faq-item" data-open={isOpen ? 'true' : 'false'}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => toggleFaq(item.id)}
                  >
                    <span className="faq-question">{item.question}</span>
                    <Plus className="faq-icon" aria-hidden="true" />
                  </button>
                  <div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    className="faq-panel"
                    hidden={!isOpen}
                  >
                    <p className="faq-answer">{item.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Cierre de conversión — Una sola acción clara */}
      <section className="conv-cta-section" aria-labelledby="final-cta-heading">
        <div className="conv-cta-card">
          <p className="conv-cta-meta">Coatzacoalcos · Domicilio gratis · 24 h</p>
          <h2 id="final-cta-heading" className="conv-cta-title">
            Tu semana sin lavar <span className="word-blue">empieza hoy</span>
          </h2>
          <p className="conv-cta-desc">
            Recibe tu cesto sin costo en casa y paga $95 únicamente cuando lo mandes a lavar.
          </p>

          <button
            type="button"
            onClick={onRequestBasket}
            className="conv-cta-button"
          >
            <span>Pedir mi cesto gratis</span>
            <ArrowRight className="conv-cta-arrow" aria-hidden="true" />
          </button>

          <p className="conv-cta-reassurance">
            Sin pagos por adelantado · Sin plazos forzados
          </p>
        </div>
      </section>

      {/* 4. Footer editorial discreto */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <span className="landing-footer-wordmark">SOMOS</span>
            <span className="landing-footer-meta">Lavandería a precio fijo · Coatzacoalcos</span>
          </div>

          <div className="landing-footer-bottom">
            <span className="landing-footer-copy">© {new Date().getFullYear()} SOMOS</span>
            <button
              type="button"
              onClick={onScrollToTop}
              className="landing-footer-top-link"
            >
              Volver arriba
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
