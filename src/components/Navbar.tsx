import { useEffect, useRef, useState } from 'react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

const links = [
  { name: 'Home', id: 'about' },
  { name: 'Education', id: 'education' },
  { name: 'Experience', id: 'experience' },
  { name: 'Internship', id: 'internship' },
  { name: 'Skills', id: 'skills' },
  { name: 'Projects', id: 'projects' },
  { name: 'Contact', id: 'contact' },
];

export default function Navbar() {
  const drawer = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('about');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => {
      const visible = links.findLast(({ id }) =>
        (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 92
      );
      setActive(visible?.id ?? 'about');
      setScrolled(window.scrollY > 50);
    };
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) drawer.current?.close(); };
    const frame = requestAnimationFrame(() => {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
      update();
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 bg-primary/95 transition-shadow ${scrolled ? 'shadow-lg' : ''}`}>
      <nav aria-label="Main navigation" className="container mx-auto flex h-16 items-center justify-between gap-3">
        <a href="#about" className="shrink-0 text-xl font-bold">
          Ritik <span className="text-secondary">Ranjan</span>
        </a>
        <div className="hidden items-center gap-3 md:flex lg:gap-8">
          {links.map(({ name, id }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
              className="whitespace-nowrap border-b-2 border-transparent py-2 text-sm text-gray-300 transition-colors hover:text-secondary aria-[current=location]:border-secondary aria-[current=location]:text-secondary lg:text-base"
            >{name}</a>
          ))}
        </div>
        <button ref={opener} type="button" aria-label="Open navigation menu" aria-controls="mobile-navigation"
          aria-expanded={open} onClick={() => { drawer.current?.showModal(); setOpen(true); }}
          className="rounded-md p-2 text-gray-200 hover:text-secondary md:hidden"
        >
          <Bars3Icon aria-hidden="true" className="h-6 w-6" />
        </button>
      </nav>
      <dialog ref={drawer} id="mobile-navigation" aria-labelledby="mobile-navigation-title"
        onClose={() => {
          setOpen(false);
          if (document.activeElement === document.body) opener.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="mobile-navigation fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-64 max-w-[90vw] overflow-y-auto overscroll-contain bg-dark text-white shadow-lg backdrop:bg-black/60"
      >
        <nav aria-labelledby="mobile-navigation-title" className="p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 id="mobile-navigation-title" className="font-semibold">Navigation</h2>
            <button type="button" aria-label="Close navigation menu" onClick={() => drawer.current?.close()}
              className="rounded-md p-2 text-gray-200 hover:text-secondary"
            ><XMarkIcon aria-hidden="true" className="h-6 w-6" /></button>
          </div>
          {links.map(({ name, id }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
              onClick={() => drawer.current?.close()}
              className="block rounded-md px-3 py-2.5 text-gray-300 transition-colors hover:text-secondary aria-[current=location]:bg-secondary/10 aria-[current=location]:text-secondary"
            >{name}</a>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
