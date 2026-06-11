import { Router, type IRouter } from "express";
import { PROPERTIES } from "../data/properties";

const router: IRouter = Router();

router.get("/properties/featured", (_req, res): void => {
  res.json(PROPERTIES.filter(p => p.isFeatured && p.status === "active").slice(0, 8));
});

router.get("/properties/stats", (_req, res): void => {
  const total = PROPERTIES.length;
  const avgPrice = total > 0 ? Math.round(PROPERTIES.reduce((s, p) => s + p.price, 0) / total) : 0;
  const cities = new Set(PROPERTIES.map(p => p.city));

  const typeCounts: Record<string, number> = {};
  const cityCounts: Record<string, number> = {};
  for (const p of PROPERTIES) {
    typeCounts[p.propertyType] = (typeCounts[p.propertyType] ?? 0) + 1;
    cityCounts[p.city] = (cityCounts[p.city] ?? 0) + 1;
  }

  res.json({
    totalProperties: total,
    avgPrice,
    totalCities: cities.size,
    byType: Object.entries(typeCounts).map(([type, count]) => ({ type, count })),
    byCity: Object.entries(cityCounts).map(([city, count]) => ({ city, count })).sort((a, b) => b.count - a.count).slice(0, 10),
  });
});

router.get("/properties", (req, res): void => {
  let results = PROPERTIES.filter(p => p.status === "active");

  const { city, propertyType, bhk, minPrice, maxPrice, furnished, query, limit, offset } = req.query as Record<string, string>;

  if (city) results = results.filter(p => p.city.toLowerCase() === city.toLowerCase());
  if (propertyType) results = results.filter(p => p.propertyType.toLowerCase() === propertyType.toLowerCase());
  if (bhk) results = results.filter(p => p.bhk === parseInt(bhk));
  if (minPrice) results = results.filter(p => p.price >= parseInt(minPrice));
  if (maxPrice) results = results.filter(p => p.price <= parseInt(maxPrice));
  if (furnished) results = results.filter(p => p.furnished?.toLowerCase() === furnished.toLowerCase());
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.state.toLowerCase().includes(q) ||
      p.propertyType.toLowerCase().includes(q) ||
      (p.description?.toLowerCase().includes(q) ?? false) ||
      (p.address?.toLowerCase().includes(q) ?? false)
    );
  }

  const lim = limit ? parseInt(limit) : 20;
  const off = offset ? parseInt(offset) : 0;
  res.json(results.slice(off, off + lim));
});

router.get("/properties/:id", (req, res): void => {
  const id = parseInt(req.params.id);
  const prop = PROPERTIES.find(p => p.id === id);
  if (!prop) {
    res.status(404).json({ error: "Property not found" });
    return;
  }
  res.json(prop);
});

export default router;
