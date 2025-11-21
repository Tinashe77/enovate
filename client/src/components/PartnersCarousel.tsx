export default function PartnersCarousel() {
  const partners = [
    { name: "TechCorp Zimbabwe", logo: "/partners/partner-1.png" },
    { name: "NetLink Solutions", logo: "/partners/partner-2.png" },
    { name: "Digital Innovations Hub", logo: "/partners/partner-3.png" },
    { name: "FinTech Zimbabwe", logo: "/partners/partner-4.png" },
    { name: "CloudServe Africa", logo: "/partners/partner-5.png" },
  ];

  // Duplicate partners array for seamless infinite loop
  const allPartners = [...partners, ...partners];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Partners & Sponsors</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Proud to collaborate with industry-leading organizations driving innovation across Zimbabwe
          </p>
        </div>

        <div className="relative overflow-hidden">
          {/* Gradient overlays for smooth fade effect */}
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10"></div>
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10"></div>

          {/* Scrolling container */}
          <div className="flex gap-12 animate-scroll hover:pause-animation">
            {allPartners.map((partner, index) => (
              <div
                key={`${partner.name}-${index}`}
                className="flex-shrink-0 w-48 h-24 flex items-center justify-center grayscale hover:grayscale-0 transition-all duration-300 opacity-70 hover:opacity-100"
              >
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-scroll {
          animation: scroll 30s linear infinite;
        }

        .pause-animation:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
