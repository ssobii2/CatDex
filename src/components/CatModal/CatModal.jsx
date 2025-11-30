import React, { memo } from 'react';
import { catUtils } from '../../utils/catUtils';

const CatModal = memo(({
  isOpen,
  cat,
  isCollected,
  onClose,
  onBackdropClick,
  onToggleCollect
}) => {
  const handleError = (e) => {
    e.target.style.display = 'none';
    e.target.nextElementSibling.style.display = 'flex';
  };

  if (!isOpen || !cat) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onBackdropClick}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden animate-modal-slide-in flex flex-col md:flex-row max-h-[90vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute left-4 top-4 z-10 p-2 rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors backdrop-blur-sm cursor-pointer"
          aria-label="Close modal"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Left Side - Image */}
        <div className="w-full md:w-2/5 relative bg-brand-light h-64 md:h-auto">
          <img
            src={cat.imageUrl}
            alt={cat.breed}
            className="w-full h-full object-cover"
            onError={handleError}
          />
          <div className="absolute inset-0 flex items-center justify-center bg-brand-light text-8xl" style={{ display: 'none' }}>
            {catUtils.getCatEmoji()}
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
            <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md ${cat.rarity === 'Legendary' ? 'bg-yellow-400/90 text-yellow-900' :
                cat.rarity === 'Rare' ? 'bg-purple-400/90 text-purple-900' :
                  'bg-white/90 text-gray-700'
              }`}>
              {catUtils.getRarityDisplay(cat.rarity)}
            </div>
          </div>
        </div>

        {/* Right Side - Info */}
        <div className="w-full md:w-3/5 p-8 overflow-y-auto custom-scrollbar bg-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-4xl font-bold text-brand-dark mb-2">{cat.name}</h2>
              <p className="text-xl text-gray-500 font-medium">{cat.breed}</p>
            </div>
            <button
              onClick={onToggleCollect}
              className={`px-6 py-2.5 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 cursor-pointer ${isCollected
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-brand-primary text-white hover:bg-brand-secondary shadow-lg hover:shadow-glow'
                }`}
            >
              {isCollected ? (
                <><span>✓</span> Collected</>
              ) : (
                <><span>🎯</span> Collect</>
              )}
            </button>
          </div>

          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-brand-light/50 border border-brand-light">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Origin</span>
                <span className="font-semibold text-brand-dark">{cat.origin || 'Unknown'}</span>
              </div>
              <div className="p-4 rounded-xl bg-brand-light/50 border border-brand-light">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">Life Span</span>
                <span className="font-semibold text-brand-dark">{cat.lifeSpan || 'Unknown'}</span>
              </div>
            </div>

            {/* Description */}
            {cat.description && (
              <div>
                <h3 className="text-lg font-bold text-brand-dark mb-2">About</h3>
                <p className="text-gray-600 leading-relaxed">{cat.description}</p>
              </div>
            )}

            {/* Attributes */}
            <div>
              <h3 className="text-lg font-bold text-brand-dark mb-4">Traits</h3>
              <div className="space-y-3">
                {[
                  { label: 'Energy', value: cat.energyLevel },
                  { label: 'Affection', value: cat.affectionLevel },
                  { label: 'Child Friendly', value: cat.childFriendly },
                  { label: 'Dog Friendly', value: cat.dogFriendly },
                  { label: 'Grooming', value: cat.grooming }
                ].map((stat) => (
                  stat.value !== null && stat.value !== undefined && (
                    <div key={stat.label} className="flex items-center">
                      <span className="w-32 text-sm text-gray-500 font-medium">{stat.label}</span>
                      <div className="flex-1 flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 flex-1 rounded-full transition-colors ${i < stat.value ? 'bg-brand-primary' : 'bg-gray-100'
                              }`}
                          />
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>

            {/* Temperament Tags */}
            {cat.temperament && cat.temperament.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-brand-dark mb-3">Temperament</h3>
                <div className="flex flex-wrap gap-2">
                  {cat.temperament.map((temp) => (
                    <span key={temp} className="px-3 py-1 rounded-lg bg-brand-light text-gray-600 text-sm font-medium border border-gray-100">
                      {temp}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Links */}
            {cat.wikipediaUrl && (
              <div className="pt-4 border-t border-brand-light">
                <a
                  href={cat.wikipediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-brand-primary font-bold hover:underline"
                >
                  Read more on Wikipedia →
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

CatModal.displayName = 'CatModal';

export default CatModal;