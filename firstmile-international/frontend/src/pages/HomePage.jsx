import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import InquiryForm from '../components/InquiryForm';
import {
  COMPANY_EMAIL,
  COMPANY_PHONE,
  PERKS,
  PRODUCTS,
  TARGET_MARKETS,
  WHATSAPP_NUMBER,
} from '../data/products';

const WHATSAPP_MESSAGE =
  'Hello Firstmile International, I would like to enquire about your textile products.';

export default function HomePage() {
  const [selectedProduct, setSelectedProduct] = useState('');

  return (
    <>
      <Header />

      <section className="hero">
        <div>
          <span className="eyebrow">INDIA · TEXTILE SOURCING & EXPORT</span>
          <h1>
            Quality textiles.
            <br />
            <em>Global connections.</em>
          </h1>
          <p>
            Connecting international buyers with cotton apparel, hotel linen and terry textile
            products from India.
          </p>
          <a className="goldbtn" href="#products">
            Explore our products ↗
          </a>{' '}
          <a className="outlinebtn" href="#contact">
            Request a quotation
          </a>
        </div>
      </section>

      <section className="intro" id="about">
        <div>
          <span className="eyebrow">WHO WE ARE</span>
          <h2>
            A considered approach to <em>textile trade.</em>
          </h2>
          <p>
            Firstmile International is an India-based textile export business focused on cotton
            apparel, hospitality linen and terry products. We aim to understand each buyer&apos;s
            requirements and coordinate suitable sourcing, product specifications and export
            processes.
          </p>
        </div>
        <img
          src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1000"
          alt="Textile production"
          loading="lazy"
        />
      </section>

      <section className="products" id="products">
        <span className="eyebrow">OUR PRODUCT RANGE</span>
        <h2>
          Textiles for everyday use
          <br />
          and hospitality.
        </h2>

        <div className="grid">
          {PRODUCTS.map((product, index) => (
            <article key={product.name}>
              <img src={product.image} alt={product.name} loading="lazy" />
              <div>
                <small>0{index + 1}</small>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <a href="#contact" onClick={() => setSelectedProduct(product.name)}>
                  Enquire about this product →
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="catalogue">
          <b>Need our product details?</b>
          <span>Request the latest product catalogue and specifications.</span>
          <a href="/catalogue.pdf" target="_blank" rel="noopener noreferrer">
            View catalogue ↗
          </a>
        </div>
      </section>

      <section className="why">
        <span className="eyebrow">THE FIRSTMILE APPROACH</span>
        <h2>
          Built around your <em>requirements.</em>
        </h2>

        <div className="perks">
          {PERKS.map(({ Icon, title, description }) => (
            <div key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="markets" id="markets">
        <div>
          <span className="eyebrow">OUR TARGET MARKETS</span>
          <h2>
            Rooted in India.
            <br />
            <em>Open to the world.</em>
          </h2>
          <p>Developing business relationships across selected international markets.</p>
          <div className="tags">
            {TARGET_MARKETS.map((market) => (
              <span key={market}>{market}</span>
            ))}
          </div>
          <small>
            Target markets; export arrangements depend on product, order and regulatory
            requirements.
          </small>
        </div>
        <img
          src="https://images.unsplash.com/photo-1494412519320-aa613dfb7738?w=1000"
          alt="Shipping containers"
          loading="lazy"
        />
      </section>

      <section className="contact" id="contact">
        <div>
          <span className="eyebrow">LET&apos;S CONNECT</span>
          <h2>
            Have a requirement?
            <br />
            <em>Let&apos;s discuss it.</em>
          </h2>
          <p>Share your product, quantity and specifications to start a business conversation.</p>
          <p>
            <Mail /> {COMPANY_EMAIL || 'Business email to be added'}
          </p>
          <p>
            <Phone /> {COMPANY_PHONE || 'Business phone to be added'}
          </p>
          <p>
            <MapPin /> Maharashtra, India
          </p>
          {WHATSAPP_NUMBER && (
            <a
              className="whatsapp"
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on WhatsApp ↗
            </a>
          )}
        </div>

        <InquiryForm selectedProduct={selectedProduct} />
      </section>

      <Footer />
    </>
  );
}
