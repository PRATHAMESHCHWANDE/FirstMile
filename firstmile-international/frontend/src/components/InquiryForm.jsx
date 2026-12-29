import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { submitInquiry } from '../services/api';

const INITIAL_FORM = {
  name: '',
  company: '',
  email: '',
  country: '',
  product: '',
  quantity: '',
  message: '',
  website: '',
};

const FORM_FIELDS = [
  { name: 'name', label: 'Full name', required: true, type: 'text', maxLength: 100 },
  { name: 'company', label: 'Company name', required: false, type: 'text', maxLength: 120 },
  { name: 'email', label: 'Business email', required: true, type: 'email', maxLength: 254 },
  { name: 'country', label: 'Country', required: true, type: 'text', maxLength: 80 },
  { name: 'quantity', label: 'Estimated quantity', required: false, type: 'text', maxLength: 80 },
];

export default function InquiryForm({ selectedProduct = '' }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      setForm((prev) => ({ ...prev, product: selectedProduct }));
    }
  }, [selectedProduct]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setStatusMessage({ text: 'Submitting…', isError: false });

    try {
      await submitInquiry(form);
      setStatusMessage({ text: 'Thank you. Your inquiry has been received.', isError: false });
      setForm(INITIAL_FORM);
    } catch (error) {
      setStatusMessage({ text: error.message || 'Submission failed.', isError: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <span className="eyebrow">BUSINESS ENQUIRY</span>
      <h3>Request a quotation</h3>

      <div className="fields">
        {FORM_FIELDS.map(({ name, label, required, type, maxLength }) => (
          <label key={name}>
            {label}
            <input
              name={name}
              value={form[name]}
              onChange={handleChange}
              required={required}
              type={type}
              maxLength={maxLength}
            />
          </label>
        ))}

        <label>
          Product
          <select name="product" value={form.product} onChange={handleChange} required>
            <option value="">Choose product</option>
            {PRODUCTS.map((product) => (
              <option key={product.name} value={product.name}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Requirements / message
        <textarea
          name="message"
          value={form.message}
          onChange={handleChange}
          required
          maxLength={3000}
          rows={4}
        />
      </label>

      <label className="trap">
        Website
        <input
          name="website"
          value={form.website}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
        />
      </label>

      <button type="submit" disabled={busy}>
        Submit enquiry <Send size={16} />
      </button>

      {statusMessage.text && (
        <p role="status" className={statusMessage.isError ? 'status-error' : ''}>
          {statusMessage.text}
        </p>
      )}
      <small>Do not include passwords or payment card details.</small>
    </form>
  );
}
