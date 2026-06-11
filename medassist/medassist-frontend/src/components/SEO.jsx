import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const siteName = "MedAssist";

const routeMetadata = {
  "/": {
    title: "MedAssist | Emergency Care, Hospital Finder & AI Medical Assistant",
    description:
      "MedAssist helps patients get emergency guidance, find nearby hospitals, manage medications, and book doctor appointments from one healthcare platform.",
    keywords:
      "emergency care, hospital finder, AI medical assistant, doctor appointment booking, medication management, MedAssist",
  },
  "/emergency": {
    title: "Emergency Medical Check | MedAssist",
    description:
      "Use MedAssist for quick emergency symptom guidance and next-step medical support when urgent care decisions matter.",
    keywords: "emergency symptom checker, urgent medical help, emergency care guidance",
  },
  "/emergency-chatbot": {
    title: "Emergency AI Chatbot | MedAssist",
    description:
      "Chat with the MedAssist emergency AI assistant for fast symptom guidance and healthcare support.",
    keywords: "AI medical chatbot, emergency chatbot, health guidance",
  },
  "/hospitals": {
    title: "Find Nearby Hospitals | MedAssist",
    description:
      "Search hospitals and medical facilities near you with MedAssist's hospital locator.",
    keywords: "nearby hospitals, hospital locator, medical facilities near me",
  },
  "/book-appointment": {
    title: "Book a Doctor Appointment | MedAssist",
    description:
      "Search doctors by specialization, consultation fee, availability, and rating, then book a MedAssist appointment.",
    keywords:
      "book doctor appointment, doctor availability, healthcare appointment booking, MedAssist",
  },
  "/login": {
    title: "Login | MedAssist",
    description:
      "Log in to MedAssist to access healthcare dashboards, appointment tools, and personalized medical support.",
    keywords: "MedAssist login, healthcare dashboard, patient login, doctor login",
    robots: "noindex, nofollow",
  },
  "/dashboard": {
    title: "Patient Dashboard | MedAssist",
    description:
      "Manage appointments, medications, prescriptions, and care information in your MedAssist dashboard.",
    keywords: "patient dashboard, medication management, healthcare appointments",
    robots: "noindex, nofollow",
  },
  "/doctor-dashboard": {
    title: "Doctor Dashboard | MedAssist",
    description:
      "Review appointments, schedules, and patient care workflows in the MedAssist doctor dashboard.",
    keywords: "doctor dashboard, appointment management, healthcare provider tools",
    robots: "noindex, nofollow",
  },
};

const defaultMetadata = routeMetadata["/"];

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }

  link.setAttribute("href", href);
}

export default function SEO() {
  const location = useLocation();

  useEffect(() => {
    const metadata = routeMetadata[location.pathname] || defaultMetadata;
    const canonicalUrl = `${window.location.origin}${location.pathname}`;
    const robots = metadata.robots || "index, follow";

    document.title = metadata.title;
    upsertMeta('meta[name="description"]', {
      name: "description",
      content: metadata.description,
    });
    upsertMeta('meta[name="keywords"]', {
      name: "keywords",
      content: metadata.keywords,
    });
    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: robots,
    });
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: metadata.title,
    });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: metadata.description,
    });
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonicalUrl,
    });
    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: metadata.title,
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: metadata.description,
    });
    upsertCanonical(canonicalUrl);

    const schema = {
      "@context": "https://schema.org",
      "@type": "MedicalWebPage",
      name: siteName,
      description: metadata.description,
      url: canonicalUrl,
      publisher: {
        "@type": "Organization",
        name: siteName,
      },
      medicalAudience: {
        "@type": "MedicalAudience",
        audienceType: "Patient",
      },
    };

    let schemaScript = document.head.querySelector(
      'script[type="application/ld+json"][data-seo-schema="true"]'
    );

    if (!schemaScript) {
      schemaScript = document.createElement("script");
      schemaScript.type = "application/ld+json";
      schemaScript.dataset.seoSchema = "true";
      document.head.appendChild(schemaScript);
    }

    schemaScript.textContent = JSON.stringify(schema);
  }, [location.pathname]);

  return null;
}
