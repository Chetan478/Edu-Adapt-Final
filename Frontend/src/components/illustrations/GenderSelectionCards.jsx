import { Check } from 'lucide-react';
import { images } from '../../assets/images';

const options = [
  {
    id: 'girl',
    label: 'Girl',
    img: images.students.girl,
    caption: 'Girl student mascot',
  },
  {
    id: 'boy',
    label: 'Boy',
    img: images.students.boy,
    caption: 'Boy student mascot',
  },
  {
    id: 'neutral',
    label: 'Prefer not to say',
    img: images.students.neutral,
    caption: 'Neutral / AI companion',
  },
];

export default function GenderSelectionCards({ value, onChange }) {
  return (
    <div className="gender-cards-grid" role="radiogroup" aria-label="Select student illustration">
      {options.map((opt) => {
        const selected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`gender-card ${selected ? 'selected' : ''}`}
            onClick={() => onChange(opt.id)}
          >
            <div style={{ position: 'relative' }}>
              <img src={opt.img} alt={opt.caption} className="illustration-contain" />
              {selected && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -6,
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: 'var(--color-deep-navy)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check size={13} />
                </span>
              )}
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
