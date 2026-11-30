import Particles, { ParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export default function HeroParticles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
      <ParticlesProvider init={loadSlim}>
        <Particles
          id="hero-particles"
          className="absolute inset-0"
          options={{
            fullScreen: { enable: false },
            fpsLimit: 45,
            particles: {
              number: { value: 40 },
              color: { value: '#22d3ee' },
              opacity: { value: 0.2 },
              size: { value: 2 },
              move: { enable: true, speed: 1 },
              links: { enable: true, color: '#22d3ee', opacity: 0.15 },
            },
          }}
        />
      </ParticlesProvider>
    </div>
  );
}
