import { useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Preloader from './components/Preloader';
import ParticleField from './components/ParticleField';
import SparkCursor from './components/SparkCursor';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Stats from './components/Stats';
import Projects from './components/Projects';
import About from './components/About';
import Services from './components/Services';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [heroReady, setHeroReady] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#07070a] text-gray-100">
      <Preloader onComplete={() => setHeroReady(true)} />
      <ParticleField />
      <SparkCursor />
      <Navbar />
      <main>
        <Hero ready={heroReady} />
        <Stats />
        <Projects />
        <About />
        <Services />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
