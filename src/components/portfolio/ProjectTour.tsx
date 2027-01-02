import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, Pause, Play, Expand, Shrink } from 'lucide-react';
import type { Project } from '../../types/portfolio';
import './ProjectTour.css';

interface Props {
  projects: Project[];
  onOpen: (project: Project) => void;
  onGrid: () => void;
  onFailure: () => void;
  blocked: boolean;
  reduced: boolean;
}
const pad = (n: number) => String(n).padStart(2, '0');
// Keep the camera settled for about half a viewport around each stop.
function stationPosition(progress: number) {
  const stop = Math.floor(progress);
  const t = Math.min(1, Math.max(0, (progress - stop - 0.2) / 0.6));
  return stop + t * t * (3 - 2 * t);
}

function route(track: HTMLElement) {
  const top = track.getBoundingClientRect().top;
  return { origin: window.scrollY + top, range: track.offsetHeight - track.firstElementChild!.clientHeight };
}

export function ProjectTour({ projects, onOpen, onGrid, onFailure, blocked, reduced }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [explore, setExplore] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const state = useRef({
    p: 0,
    velocity: 0,
    fade: 0,
    selected: null as number | null,
    progress: 0,
    writtenY: -1,
    x: 0,
    y: 0,
  });
  const count = projects.length;
  const titles = JSON.stringify(projects.map((p) => p.title));
  const current = projects[index - 1];
  const jump = (n: number) => {
    setPlaying(false);
    setExplore(false);
    const { origin, range } = route(track.current!);
    window.scrollTo({ top: origin + range * n / count, behavior: 'instant' });
    state.current.progress = n;
    state.current.selected = n;
    setIndex(n);
  };
  useEffect(() => {
    const el = canvas.current!;
    const io = new IntersectionObserver(([entry]) => {
      const inView = entry.intersectionRatio >= 0.55;
      setVisible(inView);
      if (!inView) {
        setPlaying(false);
        setExplore(false);
      }
    }, {
      threshold: [0, 0.55],
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const scene = useRef<ReturnType<typeof import('./journeyScene').createJourney> | null>(null);
  useEffect(() => {
    const el = canvas.current!;
    let cancelled = false;
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        preload.disconnect();
        import('./journeyScene')
          .then(({ createJourney }) => {
            if (cancelled) return;
            scene.current = createJourney(el, JSON.parse(titles));
            scene.current.draw(0, 0, 0, 0, 0);
            setReady(true);
          })
          .catch((error) => {
            if (!cancelled) {
              console.warn('Project tour unavailable', error);
              onFailure();
            }
          });
      },
      { rootMargin: '400px' },
    );
    preload.observe(el);
    el.addEventListener('webglcontextlost', onFailure);
    return () => {
      cancelled = true;
      preload.disconnect();
      el.removeEventListener('webglcontextlost', onFailure);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [titles, onFailure]);
  const motion = useRef({ time: 0, x: 0, y: 0, zoom: 0 });
  useEffect(() => {
    if (!visible || blocked) return;
    function syncScroll() {
      const a = state.current;
      if (playing && window.scrollY === a.writtenY) return;
      const { origin, range } = route(track.current!);
      if (!range) return;
      const progress = Math.max(0, Math.min(count, ((window.scrollY - origin) / range) * count));
      if (Math.abs(progress - a.progress) > 0.003) {
        a.selected = null;
        setPlaying(false);
        setExplore(false);
      }
      a.progress = progress;
    }
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('resize', syncScroll);
    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', syncScroll);
    };
  }, [visible, blocked, playing, count]);
  useEffect(() => {
    if (!ready || !visible || blocked) return;
    let last = performance.now(),
      frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      const a = state.current,
        m = motion.current;
      if (playing) {
        const { origin, range } = route(track.current!);
        a.progress = Math.min(count, a.progress + dt / 8);
        window.scrollTo({ top: origin + range * a.progress / count, behavior: 'instant' });
        a.writtenY = window.scrollY;
        if (a.progress >= count) setPlaying(false);
      }
      const target = stationPosition(a.progress);
      const delta = target - a.p;
      // Crossfade long jumps instead of racing through the intervening stops.
      if (reduced) {
        a.p = target;
        a.velocity = a.fade = 0;
      } else if (Math.abs(delta) > 1.6) {
        a.fade = Math.min(1, a.fade + dt / 0.2);
        a.velocity = 0;
        if (a.fade === 1) a.p = target;
      } else {
        a.fade = Math.max(0, a.fade - dt / 0.32);
        // Bound travel speed even when a trackpad sends a large burst of input.
        const speed = Math.tanh(delta * 5) * 0.85;
        a.velocity += (speed - a.velocity) * (1 - Math.exp(-dt * 11));
        const step = a.velocity * dt;
        if (Math.abs(delta) < 0.0005 || (step * delta > 0 && Math.abs(step) >= Math.abs(delta))) {
          a.p = target;
          a.velocity = 0;
        } else {
          a.p = Math.max(0, Math.min(count, a.p + step));
        }
      }
      const opacity = String(1 - a.fade);
      if (canvas.current && canvas.current.style.opacity !== opacity) canvas.current.style.opacity = opacity;
      if (a.selected === Math.round(a.p)) a.selected = null;
      setIndex(a.selected ?? Math.round(a.p));
      const f = 1 - Math.exp(-dt * 4.8);
      if (!reduced) m.time += dt;
      m.x += (a.x - m.x) * f;
      m.y += (a.y - m.y) * f;
      m.zoom += (Number(explore) - m.zoom) * (reduced ? 1 : f);
      try {
        scene.current?.draw(a.p, m.time, m.x, m.y, m.zoom);
      } catch (error) {
        console.warn(error);
        onFailure();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, ready, blocked, playing, explore, reduced, count, onFailure]);
  return (
    <div className="journey-track" ref={track} style={{height: `calc(100dvh + ${count} * max(650px, 125svh))`}}>
    <div
      className="journey"
      data-visible={visible}
      data-explore={explore}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const a = state.current;
        a.x = (2 * (e.clientX - rect.left)) / rect.width - 1;
        a.y = (2 * (e.clientY - rect.top)) / rect.height - 1;
      }}
      onPointerLeave={() => {
        state.current.x = state.current.y = 0;
      }}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLSelectElement) return;
        if (e.key === 'ArrowRight') jump((index + 1) % (count + 1));
        if (e.key === 'ArrowLeft') jump((index + count) % (count + 1));
        if (e.key === 'Escape') setExplore(false);
      }}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <div className="journey-copy" key={index}>
        <span>03 / SELECTED WORK</span>
        <h2 id="projects-heading" className={(current?.title.length ?? 0) > 25 ? 'long' : ''}>
          {current?.title || 'Projects'}
        </h2>
        <p>
          {current
            ? current.technologies?.slice(0, 4).join('   ·   ')
            : 'Scroll to explore ' + count + ' projects ↓'}
        </p>
        <button className="journey-main" onClick={() => (current ? onOpen(current) : jump(1))}>
          {current ? 'View project ↗' : 'First project →'}
        </button>
      </div>
      <div className="journey-controls">
        <button
          aria-label={playing ? 'Pause tour' : 'Play tour'}
          title={playing ? 'Pause tour' : 'Play tour'}
          onClick={() => {
            if (!playing && index === count) jump(0);
            state.current.writtenY = window.scrollY;
            setExplore(false);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
          <span>{playing ? 'Pause' : 'Play tour'}</span>
        </button>
        <button aria-label="Previous project" onClick={() => jump((index + count) % (count + 1))}>
          <ChevronLeft />
        </button>
        <label>
          <b>
            {pad(index)} / {pad(count)} ▾
          </b>
          <select aria-label="Choose project" value={index} onChange={(e) => jump(Number(e.target.value))}>
            <option value={0}>Departure</option>
            {projects.map((p, i) => (
              <option key={p.id} value={i + 1}>
                {pad(i + 1)} · {p.title}
              </option>
            ))}
          </select>
        </label>
        <button aria-label="Next project" onClick={() => jump((index + 1) % (count + 1))}>
          <ChevronRight />
        </button>
        {current && (
          <button
            aria-label={explore ? 'Exit explore' : 'Explore scene'}
            title="Explore"
            onClick={() => {
              setPlaying(false);
              setExplore(!explore);
            }}
          >
            {explore ? <Shrink /> : <Expand />}
          </button>
        )}
        <button className="journey-grid" onClick={onGrid} aria-label="Grid view">
          <LayoutGrid />
          <span>Grid view</span>
        </button>
      </div>
    </div>
    </div>
  );
}
