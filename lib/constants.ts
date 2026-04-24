export const ROLES = {
  N1: "N1",
  N2: "N2",
  N3: "N3",
  SUPERVISOR: "SUPERVISOR",
  FIELD_TECH: "FIELD_TECH",
} as const;
export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS_FR: Record<Role, string> = {
  N1: "Hotline N1",
  N2: "Support N2",
  N3: "Support N3",
  SUPERVISOR: "Superviseur",
  FIELD_TECH: "Technicien terrain",
};

export const TICKET_STATUS = {
  NEW: "NEW",
  IN_PROGRESS: "IN_PROGRESS",
  WAITING_INFO: "WAITING_INFO",
  ESCALATED: "ESCALATED",
  RESOLVED: "RESOLVED",
  CLOSED: "CLOSED",
} as const;
export type TicketStatus = (typeof TICKET_STATUS)[keyof typeof TICKET_STATUS];

export const STATUS_LABELS_FR: Record<TicketStatus, string> = {
  NEW: "Nouveau",
  IN_PROGRESS: "En cours",
  WAITING_INFO: "En attente d'info",
  ESCALATED: "Escaladé",
  RESOLVED: "Résolu",
  CLOSED: "Fermé",
};

export const PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
} as const;
export type Priority = (typeof PRIORITY)[keyof typeof PRIORITY];

export const PRIORITY_LABELS_FR: Record<Priority, string> = {
  LOW: "Basse",
  MEDIUM: "Moyenne",
  HIGH: "Haute",
  CRITICAL: "Critique",
};

export const CATEGORY = {
  BIOCHEM: "BIOCHEM",
  HEMATO: "HEMATO",
  IMMUNO: "IMMUNO",
} as const;
export type Category = (typeof CATEGORY)[keyof typeof CATEGORY];

export const CATEGORY_LABELS_FR: Record<Category, string> = {
  BIOCHEM: "Biochimie",
  HEMATO: "Hématologie",
  IMMUNO: "Immunologie",
};

export const SEVERITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
} as const;
export type Severity = (typeof SEVERITY)[keyof typeof SEVERITY];

export const INTERVENTION_TYPE = {
  REMOTE: "REMOTE",
  ONSITE: "ONSITE",
  PREVENTIVE: "PREVENTIVE",
  FIRMWARE: "FIRMWARE",
} as const;

export const INTERVENTION_LABELS_FR: Record<string, string> = {
  REMOTE: "À distance",
  ONSITE: "Sur site",
  PREVENTIVE: "Préventive",
  FIRMWARE: "Firmware",
};

export const MOROCCO_REGIONS = [
  "Tanger-Tétouan-Al Hoceïma",
  "L'Oriental",
  "Fès-Meknès",
  "Rabat-Salé-Kénitra",
  "Béni Mellal-Khénifra",
  "Casablanca-Settat",
  "Marrakech-Safi",
  "Drâa-Tafilalet",
  "Souss-Massa",
  "Guelmim-Oued Noun",
  "Laâyoune-Sakia El Hamra",
  "Dakhla-Oued Ed-Dahab",
] as const;
