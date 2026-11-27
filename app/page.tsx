import { profile } from "@/content/profile";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import About from "@/components/sections/About";
import Toolkit from "@/components/sections/Toolkit";
import Experience from "@/components/sections/Experience";
import Work from "@/components/sections/Work";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  url: profile.siteUrl,
  email: `mailto:${profile.contact.email}`,
  address: { "@type": "PostalAddress", addressLocality: profile.location },
  knowsAbout: [...new Set(profile.toolkit.flatMap((t) => t.tools))],
  sameAs: [profile.contact.linkedin, profile.contact.github, profile.contact.kaggle],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero />
      <Marquee />
      <About />
      <Toolkit />
      <Experience />
      <Work />
      <Contact />
      <Footer />
    </>
  );
}
