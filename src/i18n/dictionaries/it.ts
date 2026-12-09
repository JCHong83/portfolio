// Interface text in Italian (primary language). en.ts must have the same shape.
const it = {
  meta: {
    siteName: "JC&Co.",
    defaultTitle: "JC&Co. | Siti web e app per la tua attività",
    defaultDescription:
      "Realizzazione di siti web e app mobile per piccole e medie imprese. Milano, in tutta Italia e in Europa.",
  },
  nav: {
    home: "Home",
    services: "Servizi",
    projects: "Progetti",
    blog: "Blog",
    about: "Chi sono",
    contact: "Contatti",
    menuOpen: "Menu",
    menuClose: "Chiudi",
    cta: "Richiedi un preventivo",
  },
  languageSwitch: { label: "Lingua", it: "Italiano", en: "English" },
  services: {
    website: "Sito web",
    "mobile-app": "App mobile",
    ecommerce: "E-commerce",
    maintenance: "Manutenzione e restyling",
    other: "Altro",
  },
  footer: {
    ctaEyebrow: "Hai un progetto?",
    ctaTitle: "Costruiamo qualcosa di concreto.",
    ctaLink: "Parliamone",
    navigation: "Navigazione",
    contact: "Contatti",
    rights: "Tutti i diritti riservati.",
    vat: "P.IVA",
  },
  contact: {
    eyebrow: "Contatti — Richiesta",
    titleTop: "Parliamo del",
    titleBottom: "tuo progetto",
    direct: "Scrivimi",
    location: "Dove",
    locationText: "Milano, Italia\nDa remoto in tutta Europa",
    social: "Social",
    form: {
      name: "Nome e cognome",
      namePlaceholder: "Mario Rossi",
      email: "Email",
      emailPlaceholder: "mario@esempio.it",
      service: "Di cosa hai bisogno?",
      message: "Messaggio",
      messagePlaceholder: "Raccontami della tua attività e del progetto...",
      submit: "Invia richiesta",
      sending: "Invio in corso...",
      successEyebrow: "Messaggio inviato",
      successText: "Grazie! Ti rispondo entro un giorno lavorativo.",
      errorInvalid:
        "Inserisci nome, un'email valida e un messaggio (almeno 10 caratteri).",
      errorSend: "Invio non riuscito. Scrivimi direttamente a",
    },
  },
  notFound: {
    eyebrow: "Errore 404",
    title: "Pagina non trovata",
    text: "La pagina che cerchi non esiste o è stata spostata.",
    back: "Torna alla home",
  },
};

export default it;
export type Dictionary = typeof it;
