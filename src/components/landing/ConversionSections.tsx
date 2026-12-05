import React from 'react';
import { Link } from 'react-router-dom';

const WHATSAPP_NUMBER = '529212393938';
const WHATSAPP_PREFILL = 'Hola, me interesa el servicio de lavandería';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_PREFILL)}`;
const PHONE_TEL_URL = `tel:+${WHATSAPP_NUMBER}`;
const INSTAGRAM_URL = 'https://www.instagram.com/lavanderiasomos/';
const FACEBOOK_URL = 'https://www.facebook.com/lavanderiasomos';
const LOCAL_PHONE_DIGITS = WHATSAPP_NUMBER.length > 10 ? WHATSAPP_NUMBER.slice(-10) : WHATSAPP_NUMBER;
const FORMATTED_PHONE =
  LOCAL_PHONE_DIGITS.length === 10
    ? `${LOCAL_PHONE_DIGITS.slice(0, 3)} ${LOCAL_PHONE_DIGITS.slice(3, 6)} ${LOCAL_PHONE_DIGITS.slice(6)}`
    : LOCAL_PHONE_DIGITS;

const WhatsAppIcon: React.FC = () => (
  <svg
    className="wa-help-icon"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.9 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
  </svg>
);

const InstagramIcon: React.FC = () => (
  <svg
    className="landing-footer-social-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1.15" fill="currentColor" stroke="none" />
  </svg>
);

const FacebookIcon: React.FC = () => (
  <svg
    className="landing-footer-social-icon"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M13.5 21v-7.5h2.55l.4-3h-2.95V8.6c0-.87.24-1.46 1.49-1.46h1.59V4.45c-.28-.04-1.22-.12-2.32-.12-2.3 0-3.87 1.4-3.87 3.98v2.19H7.8v3h2.59V21h3.11Z" />
  </svg>
);

export const ConversionSections: React.FC = () => {
  return (
    <div className="conversion-stack">
      {/* 1. Contacto directo por WhatsApp y llamada */}
      <section className="conv-section wa-help-section" aria-labelledby="wa-help-heading">
        <div className="conv-inner wa-help-inner">
          <h2 id="wa-help-heading" className="wa-help-title">
            Resolvemos
            <br />
            tus dudas
          </h2>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="wa-help-btn"
            aria-label="Escríbenos por WhatsApp"
          >
            <WhatsAppIcon />
            <span>Escríbenos</span>
          </a>
          <a href={PHONE_TEL_URL} className="wa-help-call-link">
            <span>
              O llámanos al <span className="wa-help-call-num">{FORMATTED_PHONE}</span>
            </span>
          </a>
        </div>
      </section>

      {/* 2. Footer editorial discreto */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-top">
            <div className="landing-footer-brand">
              <span className="landing-footer-wordmark">SOMOS</span>
              <span className="landing-footer-meta">Lavandería a domicilio</span>
            </div>

            <div className="landing-footer-socials" aria-label="Redes sociales">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="landing-footer-social-link"
                aria-label="Instagram de SOMOS"
              >
                <InstagramIcon />
              </a>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="landing-footer-social-link"
                aria-label="Facebook de SOMOS"
              >
                <FacebookIcon />
              </a>
            </div>
          </div>

          <div className="landing-footer-bottom">
            <div className="landing-footer-legal">
              <span className="landing-footer-copy">© {new Date().getFullYear()} Somos</span>
              <span className="landing-footer-dot" aria-hidden="true">·</span>
              <Link to="/condiciones" className="landing-footer-terms-btn">
                Condiciones
              </Link>
            </div>
            <span className="landing-footer-location">Coatzacoalcos</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
