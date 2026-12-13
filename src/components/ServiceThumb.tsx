import React from 'react';

interface ServiceThumbProps {
  variant:
    | 'kitchen-express-exterior'
    | 'kitchen-deep-clean'
    | 'kitchen-chimney-bundle'
    | 'chimney-deep-clean'
    | 'value-packs'
    | 'appliances'
    | 'mini';
  size?: 'sm' | 'lg';
}

export const ServiceThumb: React.FC<ServiceThumbProps> = ({ variant, size = 'lg' }) => {
  if (variant === 'value-packs') {
    return (
      <div className={`uc-thumb-art ${size}`}>
        <span
          style={{
            fontSize: size === 'sm' ? 11 : 13,
            fontWeight: 800,
            color: '#0B7A4B',
            letterSpacing: '0.02em',
            lineHeight: 1.15,
            textAlign: 'center',
          }}
        >
          COMBO
          <br />
          DEALS
        </span>
      </div>
    );
  }

  const imageMap: Record<Exclude<ServiceThumbProps['variant'], 'value-packs'>, { src: string; alt: string }> = {
    'kitchen-chimney-bundle': {
      src: './images/chimney-stove.jpg',
      alt: 'Kitchen chimney and gas stove cleaning',
    },
    'chimney-deep-clean': {
      src: './images/chimney-stove.jpg',
      alt: 'Chimney deep cleaning',
    },
    'kitchen-deep-clean': {
      src: './images/kitchen-cabinets.jpg',
      alt: 'Complete kitchen cabinets and tiles cleaning',
    },
    'kitchen-express-exterior': {
      src: './images/kitchen-cabinets.jpg',
      alt: 'Kitchen counter, sink and cabinet exterior cleaning',
    },
    appliances: {
      src: './images/appliances-fridge.jpg',
      alt: 'Fridge and microwave interior cleaning',
    },
    mini: {
      src: './images/steam-cleaner.jpg',
      alt: 'Mini steam and exhaust fan cleaning',
    },
  };

  const img = imageMap[variant];

  return (
    <div className={`uc-thumb-art ${size}`} style={{ overflow: 'hidden' }}>
      <img src={img.src} alt={img.alt} className="uc-thumb-img" loading="lazy" />
    </div>
  );
};
