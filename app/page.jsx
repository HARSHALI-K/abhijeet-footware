'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';


const PHONE = '917020984425';
const bundleSizes = [[7, 1], [8, 2], [9, 2], [10, 1], [11, 1]];
const pairsPerBundle = bundleSizes.reduce((sum, [, count]) => sum + count, 0);
const bundleSizeLabel = bundleSizes.map(([size, count]) => `${size}×${count}`).join(', ');
const products = [
  [1, 'Kavadi All Black', 'कवडी पूर्ण काळा'],
  [2, 'Kawadi All Brown', 'कवडी पूर्ण तपकिरी'],
  [3, 'Angatha Gath All Black', 'अंगठा गाठ पूर्ण काळा'],
  [4, 'Munna Black White', 'मुन्ना काळा पांढरा'],
  [5, 'Rajniti Black White', 'राजनीती काळा पांढरा'],
  [6, 'Kawadi All Brown', 'कवडी पूर्ण तपकिरी'],
  [7, 'Kawadi Black White', 'कवडी काळा पांढरा'],
  [8, 'Munna Brown White', 'मुन्ना तपकिरी पांढरा'],
  [10, 'Gandhi Black White', 'गांधी काळा पांढरा'],
  [15, 'Minister Without Kan', 'मिनिस्टर कानाशिवाय'],
  [19, 'Black Teen Gandhi Cushion', 'ब्लॅक तीन गांधी कुशन'],
  [25, 'Brown Strappy Leather', 'तपकिरी पट्टा लेदर चप्पल'],
];

function Product({ p, add }) {
  const [qty, setQty] = useState(1);
  const [notice, setNotice] = useState('');
  const [color, setColor] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [previewOpen]);

  return (
    <>
      <article>
        <button
          type="button"
          className="product-preview"
          aria-label={`मोठा फोटो पहा / View ${p[1]} image`}
          onClick={() => setPreviewOpen(true)}
        >
          <img className="product" src={`/p${p[0]}.webp`} alt={p[1]} loading="lazy" />
        </button>
        <div className="inside">
          <small>मॉडेल / MODEL {String(p[0]).padStart(2, '0')}</small>
          <h3>{p[2]}</h3>
          <p className="product-english">{p[1]}</p>
          <div className="bundle">
            <strong>१ बंडल = ७ जोड</strong>
            <p>साईज वाटप: {bundleSizeLabel}</p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              add(p, color.trim(), Number(qty));
              setNotice('ऑर्डरमध्ये जोडले ✓');
            }}
          >
            <label>
              किती बंडल हवेत?
              <input
                type="number"
                min="1"
                max="9999"
                required
                value={qty}
                onChange={(event) => {
                  setQty(event.target.value);
                  setNotice('');
                }}
              />
            </label>
            <p className="count">एकूण जोड: {Number(qty) * pairsPerBundle}</p>
            <details className="custom-color">
              <summary>वेगळा रंग हवा आहे? (ऐच्छिक)</summary>
              <label>
                रंगाचे नाव
                <input
                  maxLength={80}
                  value={color}
                  onChange={(event) => {
                    setColor(event.target.value);
                    setNotice('');
                  }}
                  placeholder="उदा. Brown"
                />
              </label>
            </details>
            <button>ऑर्डरमध्ये जोडा</button>
            <small className="added-notice" role="status">{notice}</small>
          </form>
        </div>
      </article>
      {previewOpen && (
        createPortal(
          <div
            className="image-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Product image: ${p[1]}`}
            onClick={() => setPreviewOpen(false)}
          >
            <button
              type="button"
              className="image-modal-close"
              aria-label="Close image"
              onClick={() => setPreviewOpen(false)}
            >
              ×
            </button>
            <img
              className="image-modal-photo"
              src={`/p${p[0]}.webp`}
              alt={p[1]}
              onClick={(event) => event.stopPropagation()}
            />
          </div>,
          document.body,
        )
      )}
    </>
  );
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const total = items.reduce((sum, item) => sum + item.qty, 0);

  function add(product, color, qty) {
    setItems((oldItems) => {
      const key = `${product[0]}-${color.toLowerCase()}`;
      return oldItems.some((item) => item.key === key)
        ? oldItems.map((item) =>
            item.key === key ? { ...item, qty: item.qty + qty } : item,
          )
        : [...oldItems, { key, p: product, color, qty }];
    });
  }

  function send(event) {
    event.preventDefault();
    if (!items.length || !name.trim()) return;

    const message = [
      'नमस्कार, मला खालील चप्पल ऑर्डर करायच्या आहेत.',
      'Abhijeet Footwear - Order',
      ...items.map(
        (item, index) =>
          `${index + 1}. ${item.p[1]} / ${item.p[2]} (Model ${item.p[0]}) | Size mix ${bundleSizeLabel} | Bundles ${item.qty} | Pairs ${item.qty * pairsPerBundle} | Colour: ${item.color || 'Default'}`,
      ),
      `Total bundles: ${total}`,
      `Total pairs: ${total * pairsPerBundle}`,
      `Name: ${name.trim()}`,
      `Mobile: ${mobile}`,
      `Address: ${address.trim()}`,
      'Please confirm availability and price.',
    ].join('\n');

    window.location.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
  }

  return (
    <>
      <header>
        <a href="#home" aria-label="Abhijeet Footwear home">
          <img src="/logo.webp" alt="अभिजित फुटवेअर" />
        </a>
        <nav aria-label="Main navigation">
          <a href="#home">Home / मुख्यपृष्ठ</a>
          <a href="#collection">Collection / संग्रह</a>
          <a href="#contact">Contact / संपर्क</a>
        </nav>
      </header>
      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <small>NIRA · BARAMATI · MAHARASHTRA</small>
            <h1>परंपरेचा रुबाब.<br />प्रत्येक पावलात.</h1>
            <p className="hero-subtitle">Abhijeet Footwear &amp; Leather Works</p>
            <p className="maker-note">स्वतःचे उत्पादन / Made by us</p>
            <p className="hero-description">
              अभिजित फुटवेअर आणि लेदर वर्क्स<br />
              Discover our traditional chappal collection. आपल्या आवडची चप्पल निवडा
              आणि अधिक माहितीसाठी संपर्क साधा.
            </p>
            <div className="hero-actions">
              <a className="btn" href="#collection">संग्रह पहा / Explore</a>
              <a className="btn btn-outline" href="tel:+917020984425">Call us / फोन करा</a>
            </div>
          </div>
          <div className="hero-image">
            <img src="/p25.webp" alt="Brown strappy leather chappal" />
          </div>
        </section>

        <section className="services" aria-label="Our services">
          <div>
            <h3>होलसेल ऑर्डर / Bulk orders</h3>
            <p>मोठ्या प्रमाणात ऑर्डरसाठी संपर्क करा.</p>
          </div>
          <div>
            <h3>कमी जोड / Small orders</h3>
            <p>बंडलपेक्षा कमी जोड हवे असल्यास संपर्क करा.</p>
          </div>
          <div>
            <h3>रंग तुमच्या आवडीचा / Custom colours</h3>
            <p>आवडीच्या रंगासाठी चौकशी करा. उपलब्धता संपर्कानंतर निश्चित होईल.</p>
          </div>
          <a className="btn" href={`https://wa.me/${PHONE}`}>WhatsApp चौकशी</a>
          <a className="btn btn-outline" href="tel:+917020984425">फोन करा / Call</a>
        </section>

        <section id="collection" className="collection">
          <p className="eyebrow">MADE FOR EVERY STEP</p>
          <h2>आमचे कलेक्शन / Our collection</h2>
          <p>१. चप्पल निवडा　 २. बंडल संख्या भरा　 ३. ऑर्डरमध्ये जोडा</p>
          <div className="grid">{products.map((product) => <Product key={product[0]} p={product} add={add} />)}</div>
        </section>

        <section id="order" className="order-section">
          <p className="eyebrow">YOUR SELECTION</p>
          <h2>तुमची ऑर्डर / Your order</h2>
          {!items.length ? (
            <p>अजून चप्पल निवडलेली नाही. / No items added.</p>
          ) : (
            <div className="basket">
              {items.map((item) => (
                <div className="line" key={item.key}>
                  <img src={`/p${item.p[0]}.webp`} alt="" />
                  <div>
                    <strong>{item.p[2]}</strong><br />
                    {item.p[1]} · Sizes {bundleSizeLabel}<br />
                    Colour: {item.color || 'Default'}<br />
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() =>
                        setItems((oldItems) =>
                          oldItems
                            .map((entry) =>
                              entry.key === item.key ? { ...entry, qty: entry.qty - 1 } : entry,
                            )
                            .filter((entry) => entry.qty > 0),
                        )
                      }
                    >
                      −
                    </button>{' '}
                    {item.qty} बंडल{' '}
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        setItems((oldItems) =>
                          oldItems.map((entry) =>
                            entry.key === item.key ? { ...entry, qty: entry.qty + 1 } : entry,
                          ),
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="remove"
                    onClick={() => setItems((oldItems) => oldItems.filter((entry) => entry.key !== item.key))}
                  >
                    काढा / Remove
                  </button>
                </div>
              ))}
              <strong>एकूण बंडल / Total bundles: {total} · एकूण जोड / Total pairs: {total * pairsPerBundle}</strong>
            </div>
          )}
          <form className="customer" onSubmit={send}>
            <label>
              नाव / Name
              <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="पूर्ण नाव" />
            </label>
            <label>
              मोबाईल नंबर / Mobile
              <input
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={mobile}
                onChange={(event) => setMobile(event.target.value)}
                placeholder="10 digit mobile number"
              />
            </label>
            <label>
              पत्ता / Address
              <textarea required value={address} onChange={(event) => setAddress(event.target.value)} placeholder="पूर्ण पत्ता" />
            </label>
            <button disabled={!items.length}>WhatsApp वर ऑर्डर पाठवा / Send order</button>
            <p>WhatsApp उघडल्यानंतर Send करा. किंमत आणि उपलब्धता दुकानातून निश्चित केली जाईल.</p>
          </form>
        </section>
      </main>

      <footer id="contact">
        <div className="footer-main">
          <div className="shop-details">
            <img className="footer-logo" src="/logo.webp" alt="अभिजित फुटवेअर" />
            <p className="eyebrow">VISIT OUR SHOP</p>
            <h2>आमच्या दुकानाला भेट द्या</h2>
            <p>Abhijeet Footwear &amp; Leather Works</p>
            <p>U Complex, Shop No. 1, Nira–Baramati Road,<br />Baramati, Pune, Maharashtra – 412306.</p>
            <p className="visit-note">होलसेल खरेदीसाठी दुकानाला प्रत्यक्ष भेट द्या.</p>
            <p className="marathi-address">
              अभिजित फुटवेअर आणि लेदर वर्क्स<br />
              यू कॉम्प्लेक्स, दुकान क्र. १, नीरा–बारामती रोड,<br />
              बारामती, पुणे – ४१२३०६.
            </p>
          </div>
          <div className="footer-contact">
            <h2>संपर्क / Contact</h2>
            <a className="phone-number" href="tel:+917020984425">+91 70209 84425</a>
            <div className="footer-actions">
              <a className="btn" href="tel:+917020984425">Call / फोन करा</a>
              <a className="btn btn-outline" href={`https://wa.me/${PHONE}`} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© Abhijeet Footwear &amp; Leather Works · नीरा, महाराष्ट्र</p>
          <a className="floating" href={`https://wa.me/${PHONE}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>
        </div>
      </footer>
      {total > 0 && <a className="floating order-float" href="#order">ऑर्डर पहा / View order ({total} bundles)</a>}
    </>
  );
}
