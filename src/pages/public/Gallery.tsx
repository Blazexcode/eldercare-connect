import React from 'react';
import Card from '../../components/ui/Card';

export const Gallery: React.FC = () => {
  const [activeImage, setActiveImage] = React.useState<{ title: string; desc: string; url: string } | null>(null);

  const images = [
    { title: 'Morning Yoga Circle', desc: 'Daily gentle stretch sessions for mobility.', url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=400' },
    { title: 'Nutritious Kitchen Prep', desc: 'Fresh meals following dietary logs.', url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=400' },
    { title: 'Recreation & Board Games', desc: 'Seniors playing chess and reading.', url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=400' },
    { title: 'Visiting Doctor Audits', desc: 'Vitals check-up & medicine updates.', url: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=400' },
    { title: 'Green Garden Pathway', desc: 'Safe walk trails with handrails.', url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=400' },
    { title: 'Diwali Celebrations', desc: 'Festive lights and laughter.', url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=400' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-12">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl font-black text-zinc-900">Life at ElderCare Connect</h1>
        <p className="text-zinc-500 text-sm mt-2 font-medium">
          A glimpse into the daily routines, celebrations, and medical security we provide for our residents.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {images.map((img) => (
          <Card
            key={img.title}
            hoverable
            className="overflow-hidden p-0 border border-zinc-150 flex flex-col h-full cursor-pointer"
            onClick={() => setActiveImage(img)}
          >
            <div className="h-48 overflow-hidden relative">
              <img
                src={img.url}
                alt={img.title}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
            <div className="p-4 flex flex-col gap-1">
              <h3 className="text-sm font-bold text-zinc-900">{img.title}</h3>
              <p className="text-xs text-zinc-500">{img.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Full-Screen Preview Overlay Modal */}
      {activeImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl flex flex-col animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveImage(null)}
              className="absolute right-4 top-4 text-white bg-black/40 hover:bg-black/60 rounded-full p-2 focus:outline-none transition-colors border border-white/20"
              aria-label="Close Preview"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="max-h-[70vh] overflow-hidden">
              <img
                src={activeImage.url.replace('&w=400', '&w=800')}
                alt={activeImage.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex flex-col gap-1 bg-zinc-50 border-t border-zinc-100">
              <h3 className="text-base font-bold text-zinc-950">{activeImage.title}</h3>
              <p className="text-xs text-zinc-600 font-semibold">{activeImage.desc}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Gallery;
