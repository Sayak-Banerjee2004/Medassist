import { useEffect } from "react";
import TopBar from "../components/TopBar";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Features from "../components/Features";
import Stats from "../components/Stats";
import Chatbot from "../components/Chatbot";
import FloatingChatbot from "../components/FloatingChatbot";

export default function Home() {
  useEffect(() => {
    // Optional: Add smooth scrolling for anchor links
    const handleSmoothScroll = (e) => {
      const target = e.target.closest('a[href^="#"]');
      if (target) {
        e.preventDefault();
        const element = document.querySelector(target.getAttribute('href'));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };
    document.addEventListener('click', handleSmoothScroll);
    return () => document.removeEventListener('click', handleSmoothScroll);
  }, []);

  return (
    <div style={{ fontFamily: "Arial, sans-serif", overflowX: "hidden" }}>
      <TopBar />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Stats />
        
        {/* AI Chatbot Section */}
        <section
          className="chatbot-section"
          aria-labelledby="ai-medical-assistant-title"
        >
          <div className="chatbot-header">
            <h2>🤖 AI Medical Assistant</h2>
            <p>
              Get instant health guidance, emergency triage support, and
              medication questions answered from MedAssist's 24/7 healthcare
              assistant.
            </p>
          </div>
          <div className="chatbot-container">
            <Chatbot />
          </div>
        </section>
        
        {/* Additional sections if needed */}
        {/* Testimonials */}
        {/* Contact */}
      </main>
      
      {/* Floating Chatbot Icon */}
      <FloatingChatbot />
    </div>
  );
}
