import React, { lazy, Suspense } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Tilt from "react-parallax-tilt";
const HeroParticles = lazy(() => import('./HeroParticles'));


const Hero: React.FC = () => {
  const reducedMotion = useReducedMotion();
  return (
    <section id="about" tabIndex={-1} className="min-h-screen flex items-center pt-20 relative overflow-hidden">
      {/* Animated Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={reducedMotion ? undefined : { x: [0, 80, 0], y: [0, -50, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-20 w-72 h-72 bg-cyan-500/10 blur-3xl rounded-full"
        />
        <motion.div
          animate={reducedMotion ? undefined : { x: [0, -80, 0], y: [0, 60, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/10 blur-3xl rounded-full"
        />
      </div>

      {!reducedMotion && (
        <Suspense fallback={null}>
          <HeroParticles />
        </Suspense>
      )}

      <div className="container mx-auto px-4 grid md:grid-cols-2 gap-8 items-center relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="order-2 md:order-1"
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            About <span className="text-secondary">Me</span>
          </h1>
          <p className="my-4 text-gray-400 max-w-lg">
            Hi, I'm Ritik Ranjan, a Project Engineer at Wipro in Bengaluru, India. My primary focus is data engineering in Applied AI & Data — Business Intelligence.
          </p>
          <p className="mb-6 text-gray-400 max-w-lg">
            I graduated in Computer Science and Engineering from Haldia Institute of Technology in 2025 and have a background in full-stack development with React, TypeScript, Node.js, and .NET.
          </p>
          <div className="flex flex-wrap gap-4">
            <motion.a
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              href="#contact"
              className="btn btn-primary"
            >
              Hire me
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              href="https://drive.google.com/file/d/1xfKj21Ia6upijHSu43uSyxHF4E0vJQ5c/view?usp=drive_link"
              target="_blank"
              rel="noopener noreferrer"
              className="btn border border-gray-600 text-white hover:border-secondary hover:text-secondary"
            >
              View Resume
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 ml-2 inline-block">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </motion.a>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="order-1 md:order-2 relative"
        >
          <Tilt
            tiltEnable={!reducedMotion}
            tiltMaxAngleX={10}
            tiltMaxAngleY={10}
            glareEnable={true}
            glareMaxOpacity={0.2}
            scale={1.02}
            className="relative z-20 w-full max-w-md mx-auto"
          >
                <div className="relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-4 overflow-hidden">
                  <motion.div
                    animate={reducedMotion ? undefined : { y: [0, -15, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <img
                      src={import.meta.env.BASE_URL + "assets/profile.jpeg"}
                      width={960}
                      height={1088}
                      alt="Ritik Ranjan"
                      className="w-full rounded-2xl transition-all duration-500 hover:scale-105 shadow-[0_0_50px_rgba(34,211,238,0.35)]"
                    />
                  </motion.div>
                </div>
          </Tilt>
        </motion.div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
        <span className="text-sm text-gray-400 mb-2">Scroll down</span>
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-secondary">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
          </svg>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero; 