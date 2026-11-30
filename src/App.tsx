import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Education from './components/Education';
import Experience from './components/Experience';
import InternshipTraining from './components/Training';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Chatbot from './ui/chatbot';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip bg-primary font-poppins text-white">
        <a href="#main-content" className="sr-only z-50 rounded-md bg-secondary px-4 py-2 font-semibold text-dark focus:not-sr-only focus:fixed focus:left-4 focus:top-2">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <Hero />
          <Education />
          <Experience />
          <InternshipTraining />
          <Skills />
          <Projects />
          <Contact />
        </main>
        <Footer />
        <Chatbot />
      </div>
    </MotionConfig>
  );
}
