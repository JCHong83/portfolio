// Single source of truth for brand and contact details.
// Social links with an empty url are hidden everywhere, so a placeholder
// never renders as a dead "#" link. Fill in the url to show one.

type SocialLink = { name: string; url: string };

export const site = {
  name: "JC&Co.",
  email: "jc@jcnco.eu",
  location: "Milano, Italia",
  socials: [
    { name: "LinkedIn", url: "" },
    { name: "Instagram", url: "" },
    { name: "GitHub", url: "" },
  ] as SocialLink[],
};

export const activeSocials = site.socials.filter((s) => s.url !== "");

// Options offered in the contact form. The server action only accepts these.
export const contactServices = [
  "Website",
  "Mobile app",
  "E-commerce",
  "Maintenance / redesign",
  "Other",
] as const;
