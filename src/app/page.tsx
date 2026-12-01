import IntroOverlay from "@/components/intro/IntroOverlay";
import NavBar from "@/components/shell/NavBar";
import Home from "@/components/sections/home/Home";
import Education from "@/components/sections/education/Education";
import Skills from "@/components/sections/skills/Skills";
import Projects from "@/components/sections/projects/Projects";
import Achievements from "@/components/sections/achievements/Achievements";
import Certifications from "@/components/sections/certifications/Certifications";
import BeyondCode from "@/components/sections/beyond/BeyondCode";
import Contact from "@/components/sections/contact/Contact";
import Footer from "@/components/sections/contact/Footer";
import ScrollToTop from "@/components/shell/ScrollToTop";

export default function Page() {
  return (
    <>
      <IntroOverlay />
      <NavBar />
      <main>
        <Home />
        <Education />
        <Skills />
        <Projects />
        <Achievements />
        <Certifications />
        <BeyondCode />
        <Contact />
      </main>
      <Footer />
      <ScrollToTop />
    </>
  );
}
