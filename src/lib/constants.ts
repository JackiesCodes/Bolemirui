import type { Species } from "@/lib/supabase/database.types";

export const SPECIES_OPTIONS: { value: Species; label: string }[] = [
  { value: "cattle", label: "Cattle" },
  { value: "goat", label: "Goat" },
  { value: "sheep", label: "Sheep" },
  { value: "chicken", label: "Chicken" },
  { value: "other", label: "Other" },
];

export const DEFAULT_GESTATION_DAYS: Record<string, number> = {
  cattle: 283,
  goat: 150,
  sheep: 152,
};

export const DEFAULT_INCUBATION_DAYS: Record<string, number> = {
  chicken: 21,
};

export const ANIMAL_STATUS_OPTIONS = ["active", "sold", "deceased", "culled"] as const;

export const HEALTH_EVENT_TYPES = [
  { value: "vaccination", label: "Vaccination" },
  { value: "treatment", label: "Treatment" },
  { value: "vet_visit", label: "Vet Visit" },
  { value: "illness", label: "Illness / Injury" },
  { value: "death", label: "Death Record" },
] as const;

export const FEED_TYPES = ["Hay", "Grain", "Mineral", "Silage", "Concentrate", "Other"];

export const EXPENSE_CATEGORIES = ["Feed", "Vet", "Equipment", "Labor", "Supplies", "Other"];
export const INCOME_CATEGORIES = ["Animal Sale", "Milk", "Eggs", "Wool", "Other"];

export const REMINDER_TYPES = [
  { value: "custom", label: "Custom" },
  { value: "vaccination", label: "Vaccination" },
  { value: "breeding", label: "Breeding" },
  { value: "feed_restock", label: "Feed Restock" },
  { value: "vet_visit", label: "Vet Visit" },
] as const;
