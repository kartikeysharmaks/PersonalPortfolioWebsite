import { lazy, Suspense } from "react";

import Header from "./container/Header/Header";
import { Navbar } from "./components";

const About = lazy(() => import("./container/About/About"));
const Projects = lazy(() => import("./container/Projects/Projects"));
const Education = lazy(() => import("./container/Education/Education"));
const Work = lazy(() => import("./container/Work/Work"));
const Skills = lazy(() => import("./container/Skills/Skills"));
const Testimonials = lazy(
  () => import("./container/Testimonials/Testimonials"),
);
const Footer = lazy(() => import("./container/Footer/Footer"));

function SectionFallback() {
  return <div className="section-fallback" aria-hidden="true" />;
}

function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        <Header />

        <Suspense fallback={<SectionFallback />}>
          <About />
          <Projects />
          <Education />
          <Work />
          <Skills />
          <Testimonials />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </>
  );
}

export default App;
