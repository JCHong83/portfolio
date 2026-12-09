// Plain module (no server imports) so both the DB schema and client
// components can use it. Labels live in the dictionaries under `services`.

/** Services a project can be tagged with. */
export const SERVICE_KEYS = ["website", "mobile-app", "ecommerce", "maintenance"] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

/** Options offered in the contact form. */
export const CONTACT_SERVICES = [...SERVICE_KEYS, "other"] as const;
export type ContactService = (typeof CONTACT_SERVICES)[number];
