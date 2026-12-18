import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { viewerProfiles, type ProfileId, type Project, type SectionId } from './data/portfolio';
import type { FridayTargetSection } from './data/fridayData';
import { SmoothScrollProvider, useSmoothScroll } from './hooks/smoothScroll';
import CustomCursor from './components/CustomCursor';
import OpeningSequence from './components/OpeningSequence';
import ProfileSelector from './components/ProfileSelector';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContinueWatching from './components/ContinueWatching';
import Scene from './components/Scene';
import About from './components/About';
import Seasons from './components/Seasons';
import Originals from './components/Originals';
import TopPicks from './components/TopPicks';
import Skills from './components/Skills';
import Achievements from './components/Achievements';
import ResumeSection from './components/ResumeViewer';
import FinalCTA from './components/FinalCTA';
import { EASE } from './components/fx';

// Overlays and dedicated F.R.I.D.A.Y. showcase are lazily loaded.
const PlayIntro = lazy(() => import('./components/PlayIntro'));
const ProjectModal = lazy(() => import('./components/ProjectModal'));
const ResumeModal = lazy(() => import('./components/ResumeModal'));
const FridayShowcase = lazy(() => import('./friday/FridayShowcase'));

type Stage = 'opening' | 'profiles' | 'home';
type RouteView = { page: 'series' } | { page: 'friday'; section: FridayTargetSection };

const STORAGE_KEY = 'pruthvi-series-profile';
const VALID_FRIDAY_SECTIONS: FridayTargetSection[] = ['overview', 'trailer', 'simulator', 'architecture', 'features'];

function parseRouteFromUrl(): RouteView {
  try {
    const hash = window.location.hash.toLowerCase();
    const search = new URLSearchParams(window.location.search);
    const path = window.location.pathname.toLowerCase();

    if (hash.startsWith('#/friday') || hash.startsWith('#friday') || path.endsWith('/friday') || path.endsWith('/friday/') || search.get('project') === 'friday') {
      const parts = hash.split('#').filter(Boolean);
      const maybeSec = parts[parts.length - 1] as FridayTargetSection;
      const querySec = search.get('section') as FridayTargetSection;
      const sec = VALID_FRIDAY_SECTIONS.includes(maybeSec)
        ? maybeSec
        : VALID_FRIDAY_SECTIONS.includes(querySec)
          ? querySec
          : 'overview';
      return { page: 'friday', section: sec };
    }
  } catch {
    /* ignore malformed URLs */
  }
  return { page: 'series' };
}

function readStoredProfile(): ProfileId | null {
  try {
    const v = sessionStorage.getItem(STORAGE_KEY) || sessionStorage.getItem('sushmita-series-profile');
    if (v === 'sushmita') return 'pruthvi';
    return viewerProfiles.some((p) => p.id === v) ? (v as ProfileId) : null;
  } catch {
    return null;
  }
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <Series />
    </SmoothScrollProvider>
  );
}

function Series() {
  const [route, setRoute] = useState<RouteView>(parseRouteFromUrl);
  const stored = readStoredProfile();
  // Opening skips cleanly when visiting the shareable F.R.I.D.A.Y. URL directly.
  const [stage, setStage] = useState<Stage>(() => (route.page === 'friday' || stored ? 'home' : 'opening'));
  const [profileId, setProfileId] = useState<ProfileId>(stored ?? 'pruthvi');
  const [playing, setPlaying] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { scrollTo, lock, unlock } = useSmoothScroll();

  const order = (viewerProfiles.find((p) => p.id === profileId) ?? viewerProfiles[0]).order;

  useEffect(() => {
    const onHashOrPop = () => {
      const next = parseRouteFromUrl();
      setRoute(next);
      if (next.page === 'friday') setStage('home');
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  const openFridayShowcase = useCallback((section: FridayTargetSection = 'overview') => {
    const targetHash = section === 'overview' ? '#/friday' : `#/friday#${section}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    setStage('home');
    setRoute({ page: 'friday', section });
  }, []);

  const backToSeries = useCallback((targetSection?: string) => {
    if (window.location.hash.includes('friday')) {
      window.history.pushState(null, '', '#/');
    }
    setRoute({ page: 'series' });
    window.setTimeout(() => {
      if (targetSection) scrollTo(targetSection, { offset: -64 });
      else window.scrollTo({ top: 0, behavior: 'auto' });
    }, 80);
  }, [scrollTo]);

  useEffect(() => {
    if (route.page === 'friday' || stage === 'home') return;
    lock();
    return unlock;
  }, [route.page, stage, lock, unlock]);

  const pickProfile = useCallback(
    (id: ProfileId) => {
      setProfileId(id);
      try {
        sessionStorage.setItem(STORAGE_KEY, id);
      } catch {
        /* storage unavailable — profile simply won't persist */
      }
      if (stage !== 'home') {
        window.scrollTo(0, 0);
        setStage('home');
      } else {
        const p = viewerProfiles.find((v) => v.id === id) ?? viewerProfiles[0];
        setToast(`Now watching as ${p.name} — ${p.blurb.toLowerCase()}`);
        scrollTo(0, { offset: 0 });
      }
    },
    [stage, scrollTo],
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const closeIntro = useCallback(() => setPlaying(false), []);
  const closeProject = useCallback(() => setProject(null), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  const sections: Record<SectionId, ReactNode> = {
    about: <About />,
    journey: <Seasons />,
    originals: <Originals onOpen={setProject} onOpenFriday={openFridayShowcase} />,
    picks: <TopPicks />,
    skills: <Skills />,
    moments: <Achievements />,
    story: <ResumeSection onView={() => setResumeOpen(true)} />,
  };

  if (route.page === 'friday') {
    return (
      <div className="min-h-screen bg-[#020508] text-bone">
        <CustomCursor />
        <Suspense
          fallback={
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#020508] px-4 text-center">
              <div className="h-12 w-12 animate-pulse rounded-full border border-[#38e8ff]/60 bg-[#38e8ff]/15 shadow-[0_0_40px_rgba(56,232,255,0.45)]" />
              <p className="font-mono text-xs tracking-[0.28em] text-[#7be9ff]">INITIALIZING F.R.I.D.A.Y. EXPERIENCE...</p>
            </div>
          }
        >
          <FridayShowcase
            initialSection={route.section}
            onBack={() => backToSeries('#originals')}
            onViewResume={() => setResumeOpen(true)}
          />
        </Suspense>
        <Suspense fallback={null}>
          <AnimatePresence>{resumeOpen && <ResumeModal key="resume" onClose={closeResume} />}</AnimatePresence>
        </Suspense>
      </div>
    );
  }

  return (
    <LayoutGroup>
      <div className="grain" aria-hidden />
      <CustomCursor />

      <AnimatePresence>
        {stage === 'opening' && <OpeningSequence key="opening" onDone={() => setStage('profiles')} />}
        {stage === 'profiles' && <ProfileSelector key="profiles" onPick={pickProfile} />}
      </AnimatePresence>

      {stage === 'home' && (
        <motion.div initial={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, ease: EASE }}>
          <Navbar order={order} profileId={profileId} onSwitch={pickProfile} onOpenFriday={openFridayShowcase} />
          <main>
            <Hero key={`hero-${profileId}`} onPlay={() => setPlaying(true)} onResume={() => setResumeOpen(true)} onOpenFriday={openFridayShowcase} profileId={profileId} />
            <ContinueWatching order={order} />
            {order.map((id) => (
              <Scene key={id} id={id} className={id === 'originals' ? '!py-0 sm:!py-0' : ''}>
                {sections[id]}
              </Scene>
            ))}
            <FinalCTA onReplay={() => setStage('opening')} />
          </main>
        </motion.div>
      )}

      <Suspense fallback={null}>
        <AnimatePresence>{playing && <PlayIntro key="intro" onClose={closeIntro} />}</AnimatePresence>
        <AnimatePresence>
          {project && (
            <ProjectModal
              key="project"
              project={project}
              onClose={closeProject}
              onSwitch={setProject}
              onOpenFriday={openFridayShowcase}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>{resumeOpen && <ResumeModal key="resume" onClose={closeResume} />}</AnimatePresence>
      </Suspense>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="glass fixed bottom-6 left-1/2 z-[150] w-[min(92vw,420px)] -translate-x-1/2 rounded-xl px-5 py-3 text-center text-sm text-bone"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
