import React, { memo } from 'react';
import { catUtils } from '../../utils/catUtils';

const CatCard = memo(({ cat, isCollected, onClick }) => {
  const handleError = (e) => {
    e.target.style.display = 'none';
    e.target.nextElementSibling.style.display = 'flex';
  };

  return (
    <div
      className={`card group relative cursor-pointer h-full flex flex-col ${isCollected ? 'ring-2 ring-brand-primary ring-offset-2' : ''
        }`}
      onClick={() => onClick(cat)}
    >
      {/* Image Container */}
      <div className="relative pt-[100%] overflow-hidden bg-brand-light">
        <img
          src={cat.imageUrl}
          alt={cat.breed}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={handleError}
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-brand-light text-6xl" style={{ display: 'none' }}>
          {catUtils.getCatEmoji()}
        </div>

        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        {/* Rarity Badge */}
        <div className="absolute top-3 right-3">
          <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md ${cat.rarity === 'Legendary' ? 'bg-yellow-400 text-yellow-900' :
              cat.rarity === 'Rare' ? 'bg-purple-400 text-purple-900' :
                'bg-white/90 text-gray-700'
            }`}>
            {catUtils.getRarityDisplay(cat.rarity)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-brand-dark group-hover:text-brand-primary transition-colors">
            {cat.name}
          </h3>
          {isCollected && (
            <span className="text-brand-primary" title="Collected">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </span>
          )}
        </div>

        <p className="text-sm text-gray-500 font-medium mb-4">{cat.breed}</p>

        <div className="mt-auto space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Energy</span>
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`w-4 h-1.5 rounded-full ${i < (cat.energyLevel || 3) ? 'bg-brand-secondary' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Affection</span>
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`w-4 h-1.5 rounded-full ${i < (cat.affectionLevel || 3) ? 'bg-brand-primary' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

CatCard.displayName = 'CatCard';

export default CatCard;