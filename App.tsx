
import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

interface Star {
  style: React.CSSProperties;
}

interface Planet {
  name: string;
  description: string;
  textureUrl: string;
  ringUrl?: string; // For Saturn's rings
}

const planetsData: Planet[] = [
  {
    name: 'Mercury',
    description: 'The smallest planet in our solar system and nearest to the Sun.',
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_mercury.jpg',
  },
  {
    name: 'Venus',
    description: 'The second planet from the Sun, known for its thick, toxic atmosphere.',
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_venus_surface.jpg',
  },
  {
    name: 'Earth',
    description: 'Our home planet, the only place known to harbor life.',
    textureUrl: 'https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73909/world.topo.bathy.200412.3x5400x2700.jpg',
  },
  {
    name: 'Mars',
    description: 'The "Red Planet," known for its iron-rich dust and potential for past life.',
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_mars.jpg',
  },
  {
    name: 'Jupiter',
    description: 'The largest planet, a gas giant with a Great Red Spot bigger than Earth.',
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_jupiter.jpg',
  },
  {
    name: 'Saturn',
    description: 'Famous for its stunning ring system, made of ice and rock particles.',
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_saturn.jpg',
    ringUrl: 'https://www.solarsystemscope.com/textures/download/2k_saturn_ring_alpha.png',
  },
  {
    name: 'Uranus',
    description: 'An ice giant that rotates on its side, with a faint ring system.',
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_uranus.jpg',
  },
  {
    name: 'Neptune',
    description: 'The windiest planet in our solar system, a dark and cold ice giant.',
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_neptune.jpg',
  },
];

const CARD_WIDTH_PX = 300;
const CARD_MARGIN_PX = 16; // Corresponds to 1rem in CSS
const CARD_FULL_WIDTH_PX = CARD_WIDTH_PX + CARD_MARGIN_PX * 2;

function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [stars, setStars] = useState<Star[]>([]);
  const [currentPlanetIndex, setCurrentPlanetIndex] = useState(2); // Start with Earth
  const [isPlanetsSectionVisible, setIsPlanetsSectionVisible] = useState(false);
  const [globeTargetStyles, setGlobeTargetStyles] = useState<React.CSSProperties | null>(null);
  const [isGlobeDocked, setIsGlobeDocked] = useState(false);
  const [isCarouselMoving, setIsCarouselMoving] = useState(false);
  
  const planetsSectionRef = useRef<HTMLDivElement>(null);
  const smallGlobeRef = useRef<HTMLDivElement>(null);

  const observerCallback = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    setIsPlanetsSectionVisible(entry.isIntersecting);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: '0px',
      threshold: 0.6, // When 60% of the section is visible
    });
    const currentRef = planetsSectionRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [observerCallback]);
  
  // Effect to handle the globe's flight animation and section state reset
  useEffect(() => {
    const wrapperRect = smallGlobeRef.current?.getBoundingClientRect();
    const isEarthSelected = planetsData[currentPlanetIndex].name === 'Earth';
    
    // This condition triggers the flight animation:
    // Section is visible, Earth is selected, AND the globe isn't already docked.
    if (isPlanetsSectionVisible && isEarthSelected && !isGlobeDocked) {
      if (wrapperRect && wrapperRect.width > 0) {
        const targetSize = 200;
        setGlobeTargetStyles({
          top: `${wrapperRect.top + (wrapperRect.height - targetSize) / 2}px`,
          left: `${wrapperRect.left + (wrapperRect.width - targetSize) / 2}px`,
          width: `${targetSize}px`,
          height: `${targetSize}px`,
        });
      }
    } 
    // This condition resets the entire section's state when we scroll away from it.
    else if (!isPlanetsSectionVisible && isGlobeDocked) {
      setGlobeTargetStyles(null);
      setIsGlobeDocked(false);
      setCurrentPlanetIndex(2); // Reset to Earth
    }
  }, [isPlanetsSectionVisible, currentPlanetIndex, isGlobeDocked]);


  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    const generateStars = () => {
      const newStars: Star[] = [];
      const numStars = 80;
      for (let i = 0; i < numStars; i++) {
        const style: React.CSSProperties = {
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          animationDuration: `${Math.random() * 3 + 2}s`,
          animationDelay: `${Math.random() * 3}s`,
        };
        newStars.push({ style });
      }
      setStars(newStars);
    };

    generateStars();
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handlePrevPlanet = () => {
    if (currentPlanetIndex > 0 && !isCarouselMoving) {
      setIsCarouselMoving(true);
      setCurrentPlanetIndex(prev => prev - 1);
    }
  };

  const handleNextPlanet = () => {
    if (currentPlanetIndex < planetsData.length - 1 && !isCarouselMoving) {
      setIsCarouselMoving(true);
      setCurrentPlanetIndex(prev => prev + 1);
    }
  };

  const handleGlobeTransitionEnd = () => {
    // Finalize the animation by hiding the main globe and showing the card's globe
    if (isPlanetsSectionVisible && planetsData[currentPlanetIndex].name === 'Earth') {
      setIsGlobeDocked(true);
    }
  };

  const handleCarouselTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    // Ensure this only fires for the transform property on the carousel itself
    if (e.propertyName === 'transform' && e.target === e.currentTarget) {
      setIsCarouselMoving(false);
    }
  };

  const carouselOffset = CARD_FULL_WIDTH_PX / 2 + currentPlanetIndex * CARD_FULL_WIDTH_PX;

  return (
    <div className="app-container">
      <div className={`stars-container ${isScrolled ? 'scrolled' : ''}`}>
        {stars.map((star, i) => (
          <div key={i} className="star" style={star.style} />
        ))}
      </div>

      <header className="header">
        <a href="#" className="logo">PLANET EARTH</a>
        <nav className="nav-menu">
          <a href="#">Events</a>
          <a href="#">News</a>
          <a href="#">Blog</a>
        </nav>
      </header>
      
      <div 
        className={`globe ${isScrolled ? 'scrolled' : ''} ${isGlobeDocked ? 'docked' : ''}`}
        style={globeTargetStyles || {}}
        onTransitionEnd={handleGlobeTransitionEnd}
      ></div>

      <main className="hero-section">
        <div className="hero-content">
          <h1 className="title">Planet Earth</h1>
          <p className="info-text">
            Our home planet is the third planet from the Sun, and the only place
            we know of so far that’s inhabited by living things.
          </p>
          <button className="cta-button">
            Get Started
          </button>
        </div>
      </main>

      <div className="indented-content">
        <section className="about-section">
          <div className="about-content">
            <h2 className="about-title">The Earth</h2>
            <p className="about-text">
              While Earth is only the fifth largest planet, it is a world of incredible complexity and the only one known to harbor life. Its vast oceans of liquid water, a protective atmosphere rich in nitrogen and oxygen, and a powerful magnetic field shield it from harmful solar radiation. This unique combination, along with its ideal distance from the Sun—the "Goldilocks Zone"—allows for the perfect conditions to support millions of species. It is the biggest of the four rocky planets closest to the Sun, and its name has been used for at least a millennium.
            </p>
          </div>
        </section>

        <section className="planets-section" ref={planetsSectionRef}>
          <h2 className="planets-title">Explore Our Solar System</h2>
          <div className="planets-carousel-container">
            <button onClick={handlePrevPlanet} className="carousel-nav-btn prev" aria-label="Previous Planet" disabled={isCarouselMoving || currentPlanetIndex === 0}>&lt;</button>
            <div className="planets-carousel-wrapper">
               <div className="planets-carousel" style={{ transform: `translateX(-${carouselOffset}px)` }} onTransitionEnd={handleCarouselTransitionEnd}>
                {planetsData.map((planet) => {
                  const isEarth = planet.name === 'Earth';
                  return (
                    <div key={planet.name} className={`planet-card ${isEarth ? 'earth-card' : ''}`}>
                      {isEarth ? (
                        <div ref={smallGlobeRef} className="planet-card-globe-wrapper">
                          <div className={`planet-card-globe ${isGlobeDocked ? 'visible' : ''}`}></div>
                        </div>
                      ) : (
                         <div className="planet-card-image-wrapper">
                            <div className="planet-sphere-container">
                              <div 
                                className="planet-sphere" 
                                style={{ backgroundImage: `url(${planet.textureUrl})` }}
                              ></div>
                              {planet.ringUrl && (
                                <div 
                                  className="planet-rings" 
                                  style={{ backgroundImage: `url(${planet.ringUrl})` }}
                                ></div>
                              )}
                            </div>
                          </div>
                      )}
                      <div className="planet-info">
                        <h3>{planet.name}</h3>
                        <p>{planet.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <button onClick={handleNextPlanet} className="carousel-nav-btn next" aria-label="Next Planet" disabled={isCarouselMoving || currentPlanetIndex === planetsData.length - 1}>&gt;</button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
