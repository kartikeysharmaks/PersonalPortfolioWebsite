import Header from "./container/Header/Header";
import Navbar from "./components/Navbar/Navbar";
import About from "./container/About/About";
import Projects from "./container/Projects/Projects";
import Education from "./container/Education/Education";
import Work from "./container/Work/Work";
import Skills from "./container/Skills/Skills";
import Testimonials from "./container/Testimonials/Testimonials";
import Footer from "./container/Footer/Footer";

function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        <Header />

        <About />
        <Projects />
        <Education />
        <Work />
        <Skills />
        <Testimonials />
      </main>

      <Footer />
    </>
  );
}

export default App;
