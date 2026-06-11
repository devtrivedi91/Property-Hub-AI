const FAVORITES_KEY = "propertyhub_favorites";
const COMPARE_KEY = "propertyhub_compare";
const VISITS_KEY = "propertyhub_visits";

export interface StoredVisit {
  id: string;
  propertyId: number;
  propertyTitle: string;
  propertyCity: string;
  propertyImage: string;
  visitDate: string;
  visitTime: string;
  notes: string;
  status: "pending" | "confirmed" | "cancelled";
  bookedAt: string;
}

export function getFavorites(): number[] {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addFavorite(propertyId: number): void {
  const favs = getFavorites();
  if (!favs.includes(propertyId)) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favs, propertyId]));
  }
}

export function removeFavorite(propertyId: number): void {
  const favs = getFavorites().filter(id => id !== propertyId);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
}

export function isFavorite(propertyId: number): boolean {
  return getFavorites().includes(propertyId);
}

export function getCompare(): number[] {
  try {
    return JSON.parse(localStorage.getItem(COMPARE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addCompare(propertyId: number): boolean {
  const list = getCompare();
  if (list.includes(propertyId)) return false;
  if (list.length >= 4) return false;
  localStorage.setItem(COMPARE_KEY, JSON.stringify([...list, propertyId]));
  return true;
}

export function removeCompare(propertyId: number): void {
  const list = getCompare().filter(id => id !== propertyId);
  localStorage.setItem(COMPARE_KEY, JSON.stringify(list));
}

export function isInCompare(propertyId: number): boolean {
  return getCompare().includes(propertyId);
}

export function getVisits(): StoredVisit[] {
  try {
    return JSON.parse(localStorage.getItem(VISITS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addVisit(visit: Omit<StoredVisit, "id" | "bookedAt" | "status">): StoredVisit {
  const visits = getVisits();
  const newVisit: StoredVisit = {
    ...visit,
    id: crypto.randomUUID(),
    status: "pending",
    bookedAt: new Date().toISOString(),
  };
  localStorage.setItem(VISITS_KEY, JSON.stringify([...visits, newVisit]));
  return newVisit;
}

export function cancelVisit(id: string): void {
  const visits = getVisits().map(v => v.id === id ? { ...v, status: "cancelled" as const } : v);
  localStorage.setItem(VISITS_KEY, JSON.stringify(visits));
}
