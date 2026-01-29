import { useEffect } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import {
  HeroSection,
  AboutSection,
  DepartmentsSection,
  ServicesSection,
  DoctorsSection,
  TestimonialsSection,
  PartnersSection,
  NewsSection,
  CTASection,
  NewsletterSection,
} from '../components/sections';

const HomePage = () => {
  useEffect(() => {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false,
    });
  }, []);

  return (
    <>
      <HeroSection />
      <AboutSection />
      <DepartmentsSection limit={6} />
      <ServicesSection limit={6} />
      <DoctorsSection limit={3} />
      <PartnersSection />
      <NewsSection />
      <NewsletterSection />
      <CTASection />
      <TestimonialsSection />
    </>
  );
};

export default HomePage;
