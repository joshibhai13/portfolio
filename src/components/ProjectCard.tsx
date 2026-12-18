import { motion } from 'framer-motion';
import type { Project } from '../data/portfolio';
import type { FridayTargetSection } from '../data/fridayData';
import { EASE, Tilt } from './fx';
import { ProjectArt } from './Poster';

export default function ProjectCard({
  project,
  index,
  onOpen,
  onOpenFriday,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
  onOpenFriday?: (section: FridayTargetSection) => void;
}) {
  const isFlagship = Boolean(project.flagship && onOpenFriday);

  return (
    <motion.article
      className={
        isFlagship
          ? 'w-[88vw] shrink-0 snap-start sm:w-[70vw] lg:w-[54vw] xl:w-[50vw]'
          : 'w-[84vw] shrink-0 snap-start sm:w-[62vw] lg:w-[46vw] xl:w-[42vw]'
      }
      initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px -10% 0px 0px' }}
      transition={{ duration: 0.9, delay: index * 0.08, ease: EASE }}
    >
      <Tilt max={5} className="group rounded-2xl">
        <div
          role="button"
          tabIndex={0}
          data-cursor="view"
          onClick={onOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen();
            }
          }}
          aria-label={`Open ${project.title}`}
          className={`focus-ring relative overflow-hidden rounded-2xl ring-1 transition duration-500 group-hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85)] ${
            isFlagship
              ? 'min-h-[470px] ring-[#38e8ff]/30 group-hover:ring-[#38e8ff]/65 sm:aspect-[16/11] lg:aspect-auto lg:h-[68vh]'
              : 'aspect-[4/5] ring-white/10 group-hover:ring-white/25 sm:aspect-[16/12] lg:aspect-auto lg:h-[68vh]'
          }`}
        >
          <motion.div layoutId={`art-${project.id}`} className="absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-cine)] group-hover:scale-[1.05]">
              <ProjectArt project={project} />
            </div>
          </motion.div>

          <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2 sm:left-7 sm:top-7">
            <span className={`font-display text-xl leading-none ${isFlagship ? 'text-[#38e8ff]' : 'text-crimson-2'}`}>
              {isFlagship ? '★' : 'S'}
            </span>
            <span className="text-[10px] font-bold tracking-[0.34em] text-bone/90">
              {isFlagship ? 'FLAGSHIP ORIGINAL' : 'ORIGINAL'}
            </span>
          </div>
          <span
            className={`absolute right-5 top-5 rounded border px-2 py-0.5 text-[10px] font-bold text-bone sm:right-7 sm:top-7 ${
              isFlagship ? 'border-[#38e8ff]/40 bg-[#051a26]/80 text-[#9cf8ff]' : 'border-white/30'
            }`}
          >
            {project.year}
          </span>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 [transform:translateZ(40px)]">
            <p className={`mb-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] ${isFlagship ? 'text-[#7be9ff]' : 'text-mist'}`}>
              {project.genre}
            </p>
            <motion.h3 layoutId={`title-${project.id}`} className="font-display text-[clamp(2.5rem,5vw,4.8rem)] leading-[0.86] tracking-wide text-bone">
              {project.title}
            </motion.h3>
            {project.tagline && (
              <p className="mt-1.5 font-sans text-xs font-semibold uppercase tracking-[0.26em] text-[#9cf8ff]/95 sm:text-sm">
                {project.tagline}
              </p>
            )}
            <p className={`mt-2.5 text-sm leading-relaxed text-bone/80 sm:text-[15px] ${isFlagship ? 'max-w-xl' : 'max-w-md'}`}>
              {project.logline}
            </p>
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {project.stack.slice(0, isFlagship ? 6 : project.stack.length).map((t) => (
                <span
                  key={t}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur ${
                    isFlagship
                      ? 'border border-[#38e8ff]/25 bg-[#031420]/70 text-[#d8f8ff]'
                      : 'bg-black/35 text-bone/90'
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>

            {isFlagship && onOpenFriday ? (
              <div className="mt-5 flex flex-wrap items-center gap-2.5" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  data-cursor="play"
                  onClick={() => onOpenFriday('trailer')}
                  className="flex min-h-11 items-center gap-2 rounded-md bg-[#38e8ff] px-4 py-2 text-xs font-bold tracking-wide text-[#020912] transition hover:bg-[#8ef6ff] sm:px-5 sm:text-sm"
                >
                  ▶ Watch Trailer
                </button>
                <button
                  type="button"
                  data-cursor="play"
                  onClick={() => onOpenFriday('simulator')}
                  className="flex min-h-11 items-center gap-2 rounded-md border border-[#38e8ff]/45 bg-[#041826]/85 px-4 py-2 text-xs font-semibold text-bone backdrop-blur transition hover:border-[#38e8ff] hover:bg-[#07293f] sm:text-sm"
                >
                  Try Interactive Demo
                </button>
                <button
                  type="button"
                  data-cursor="view"
                  onClick={() => onOpenFriday('architecture')}
                  className="flex min-h-11 items-center gap-2 rounded-md border border-white/25 bg-black/45 px-4 py-2 text-xs font-semibold text-bone/95 backdrop-blur transition hover:border-bone hover:bg-white/10 sm:text-sm"
                >
                  Explore Architecture
                </button>
              </div>
            ) : (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="flex min-h-11 items-center gap-2 rounded-md bg-bone px-5 text-sm font-bold text-ink transition group-hover:bg-white">
                  ▶ View Project
                </span>
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="link"
                    onClick={(e) => e.stopPropagation()}
                    className="flex min-h-11 items-center gap-2 rounded-md border border-white/25 bg-black/30 px-4 text-sm font-semibold text-bone backdrop-blur transition hover:border-bone"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </Tilt>
    </motion.article>
  );
}
