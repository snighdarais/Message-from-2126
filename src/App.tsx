import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { WelcomePortal } from './components/WelcomePortal';
import { EstablishTransmission } from './components/EstablishTransmission';
import { ActiveDestination, Navbar } from './components/Navbar';
import { ExplorationHub } from './components/ExplorationHub';
import { SectorEntryTransition } from './components/SectorEntryTransition';
import { TransitSectorId } from './components/three/SectorTransitCanvas';
import { SectorCivilization } from './components/sections/SectorCivilization';
import { MarsBeyondSection } from './components/sections/MarsBeyondSection';
import { EarthNatureSection } from './components/sections/EarthNatureSection';
import { SectorUnknownFuture } from './components/sections/SectorUnknownFuture';
import { ComparisonSection } from './components/sections/ComparisonSection';
import { Footer } from './components/Footer';

type JourneyStage = 'welcome' | 'transmission' | 'explore';

function isTransitSector(dest: ActiveDestination): dest is TransitSectorId {
  return (
    dest === 'sector-civilization' ||
    dest === 'sector-beyond' ||
    dest === 'sector-earth' ||
    dest === 'sector-unknown'
  );
}

export default function App() {
  const [stage, setStage] = useState<JourneyStage>('welcome');
  const [destination, setDestination] = useState<ActiveDestination>('hub');
  const [transitTarget, setTransitTarget] = useState<TransitSectorId | null>(null);

  const handleSelectDestination = useCallback(
    (dest: ActiveDestination) => {
      if (dest === destination && !transitTarget) return;

      if (isTransitSector(dest)) {
        setTransitTarget(dest);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      setTransitTarget(null);
      setDestination(dest);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [destination, transitTarget]
  );

  const handleTransitComplete = useCallback(() => {
    if (transitTarget) {
      setDestination(transitTarget);
      setTransitTarget(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [transitTarget]);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (stage === 'welcome') {
    return <WelcomePortal onEnter={() => setStage('transmission')} />;
  }

  if (stage === 'transmission') {
    return (
      <EstablishTransmission
        onConnected={() => {
          setStage('explore');
          setDestination('hub');
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#08080A] text-[#F4F4F5] overflow-x-clip">
      <Navbar currentView={destination} onSelectView={handleSelectDestination} />

      {/* 3D Orbital Suit/Pod Transit Sequence when entering any of the 4 sectors */}
      {transitTarget && (
        <SectorEntryTransition
          targetSector={transitTarget}
          onComplete={handleTransitComplete}
        />
      )}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={destination}
            initial={
              destination === 'hub'
                ? { opacity: 0, scale: 1.04 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          >
            {destination === 'hub' && (
              <ExplorationHub onSelectDestination={handleSelectDestination} />
            )}
            {destination === 'sector-civilization' && (
              <SectorCivilization onBackToHub={() => handleSelectDestination('hub')} />
            )}
            {destination === 'sector-beyond' && (
              <MarsBeyondSection onBackToHub={() => handleSelectDestination('hub')} />
            )}
            {destination === 'sector-earth' && (
              <EarthNatureSection onBackToHub={() => handleSelectDestination('hub')} />
            )}
            {destination === 'sector-unknown' && (
              <SectorUnknownFuture onBackToHub={() => handleSelectDestination('hub')} />
            )}
            {destination === 'comparison' && (
              <ComparisonSection onBackToHub={() => handleSelectDestination('hub')} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onBackToTop={handleBackToTop} />

      {/* Floating Back-to-Top Control */}
      <button
        type="button"
        aria-label="Back to top"
        onClick={handleBackToTop}
        className="fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full bg-[#141519] border border-[#CBD0D8]/25 hover:border-[#D98A43] text-[#D98A43] flex items-center justify-center shadow-lg transition-colors"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </div>
  );
}
