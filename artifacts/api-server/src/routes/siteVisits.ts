import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, siteVisitsTable, propertiesTable } from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { BookSiteVisitBody, UpdateSiteVisitBody, UpdateSiteVisitParams, CancelSiteVisitParams } from "@workspace/api-zod";

const router: IRouter = Router();

function mapVisit(v: typeof siteVisitsTable.$inferSelect, property?: typeof propertiesTable.$inferSelect | null) {
  return {
    id: v.id,
    propertyId: v.propertyId,
    userId: v.userId,
    agentId: v.agentId,
    visitDate: v.visitDate,
    visitTime: v.visitTime,
    status: v.status,
    notes: v.notes,
    createdAt: v.createdAt.toISOString(),
    property: property
      ? {
          id: property.id,
          title: property.title,
          price: property.price,
          propertyType: property.propertyType,
          bhk: property.bhk,
          carpetArea: property.carpetArea,
          superBuiltArea: property.superBuiltArea,
          city: property.city,
          state: property.state,
          address: property.address,
          images: property.images ?? [],
          amenities: property.amenities ?? [],
          agentName: property.agentName,
          agentPhone: property.agentPhone,
          furnished: property.furnished,
          parking: property.parking,
          isFeatured: property.isFeatured,
          status: property.status,
          description: property.description,
          pincode: property.pincode,
          latitude: property.latitude,
          longitude: property.longitude,
          agentId: property.agentId,
          createdAt: property.createdAt.toISOString(),
          updatedAt: property.updatedAt.toISOString(),
        }
      : undefined,
  };
}

router.get("/site-visits", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const visits = await db
    .select()
    .from(siteVisitsTable)
    .where(eq(siteVisitsTable.userId, req.userId!));

  const withProperties = await Promise.all(
    visits.map(async (v) => {
      const [prop] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, v.propertyId));
      return mapVisit(v, prop);
    })
  );
  res.json(withProperties);
});

router.post("/site-visits", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = BookSiteVisitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [visit] = await db
    .insert(siteVisitsTable)
    .values({
      userId: req.userId!,
      propertyId: parsed.data.propertyId,
      visitDate: parsed.data.visitDate,
      visitTime: parsed.data.visitTime,
      notes: parsed.data.notes ?? null,
      status: "pending",
    })
    .returning();

  const [prop] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, visit.propertyId));
  res.status(201).json(mapVisit(visit, prop));
});

router.patch("/site-visits/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = UpdateSiteVisitParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSiteVisitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [visit] = await db
    .update(siteVisitsTable)
    .set(parsed.data)
    .where(eq(siteVisitsTable.id, params.data.id))
    .returning();
  if (!visit) {
    res.status(404).json({ error: "Visit not found" });
    return;
  }
  const [prop] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, visit.propertyId));
  res.json(mapVisit(visit, prop));
});

router.delete("/site-visits/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = CancelSiteVisitParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(siteVisitsTable).where(eq(siteVisitsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
