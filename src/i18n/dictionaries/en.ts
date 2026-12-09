import type { Dictionary } from "./it";

// Interface text in English. Must match the shape of it.ts.
const en: Dictionary = {
  meta: {
    siteName: "JC&Co.",
    defaultTitle: "JC&Co. | Websites and apps for your business",
    defaultDescription:
      "Websites and mobile apps for small and medium businesses. Based in Milan, working across Italy and Europe.",
  },
  nav: {
    home: "Home",
    services: "Services",
    projects: "Work",
    blog: "Blog",
    about: "About",
    contact: "Contact",
    menuOpen: "Menu",
    menuClose: "Close",
    cta: "Get a quote",
  },
  languageSwitch: { label: "Language", it: "Italiano", en: "English" },
  services: {
    website: "Website",
    "mobile-app": "Mobile app",
    ecommerce: "E-commerce",
    maintenance: "Maintenance & redesign",
    other: "Other",
  },
  footer: {
    ctaEyebrow: "Have a project?",
    ctaTitle: "Let's build something real.",
    ctaLink: "Start a conversation",
    navigation: "Navigation",
    contact: "Contact",
    rights: "All rights reserved.",
    vat: "VAT",
  },
  contact: {
    eyebrow: "Contact — Inquiry",
    titleTop: "Let's talk about",
    titleBottom: "your project",
    direct: "Write to me",
    location: "Location",
    locationText: "Milan, Italy\nRemote across Europe",
    social: "Social",
    form: {
      name: "Full name",
      namePlaceholder: "Jane Smith",
      email: "Email",
      emailPlaceholder: "jane@example.com",
      service: "What do you need?",
      message: "Message",
      messagePlaceholder: "Tell me about your business and your project...",
      submit: "Send inquiry",
      sending: "Sending...",
      successEyebrow: "Message sent",
      successText: "Thank you! I'll get back to you within one business day.",
      errorInvalid: "Please enter your name, a valid email and a message (at least 10 characters).",
      errorSend: "Sending failed. Please write to me directly at",
    },
  },
  notFound: {
    eyebrow: "Error 404",
    title: "Page not found",
    text: "The page you're looking for doesn't exist or has moved.",
    back: "Back to home",
  },
};

export default en;
