import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { useI18n } from '../i18n/I18nProvider';
import { MAX_QTY } from '../state/cart';

interface Props { value: number; onChange: (n: number) => void; label: string; min?: number }

export function QtyControl({ value, onChange, label, min = 1 }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);

  const commit = () => {
    const n = parseInt(draft, 10);
    if (Number.isFinite(n) && n >= min) onChange(Math.min(n, MAX_QTY));
    else setDraft(String(value));
  };

  return (
    <div className="qty" role="group" aria-label={`${t.cart.quantity}: ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label={t.cart.decrease} disabled={value <= min}>
        <Icon name="minus" size={16} />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        aria-label={t.cart.quantity}
      />
      <button type="button" onClick={() => onChange(value + 1)} aria-label={t.cart.increase} disabled={value >= MAX_QTY}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
