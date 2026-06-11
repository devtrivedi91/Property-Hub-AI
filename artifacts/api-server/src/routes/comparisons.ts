import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, comparisonsTable, propertiesTable } from "@workspace/db";
import { optionalAuth, type AuthRequest } from "../middlewares/auth";
import { AddComparisonBody, RemoveComparisonParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/comparisons", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) {
    res.json([]);
    return;
  }
  const comps = await db.select().from(comparisonsTable).where(eq(comparisonsTable.sessionId, sessionId));
  const withProperties = await Promise.all(
    comps.map(async (c) => {
      const [prop] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, c.propertyId));
      return {
        id: c.id,
        sessionId: c.sessionId,
        propertyId: c.propertyId,
        createdAt: c.createdAt.toISOString(),
        property: prop
          ? {
              id: prop.id,
              title: prop.title,
              price: prop.price,
              propertyType: prop.propertyType,
              bhk: prop.bhk,
              carpetArea: prop.carpetArea,
              superBuiltArea: prop.superBuiltArea,
              city: prop.city,
              state: prop.state,
              address: prop.address,
              images: prop.images ?? [],
              amenities: prop.amenities ?? [],
              agentName: prop.agentName,
              agentPhone: prop.agentPhone,
              furnished: prop.furnished,
              parking: prop.parking,
              isFeatured: prop.isFeatured,
              status: prop.status,
              description: prop.description,
              pincode: prop.pincode,
              latitude: prop.latitude,
              longitude: prop.longitude,
              agentId: prop.agentId,
              createdAt: prop.createdAt.toISOString(),
              updatedAt: prop.updatedAt.toISOString(),
            }
          : undefined,
      };
    })
  );
  res.json(withProperties);
});

router.post("/comparisons", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = AddComparisonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const existing = await db
    .select()
    .from(comparisonsTable)
    .where(eq(comparisonsTable.sessionId, parsed.data.sessionId));
  if (existing.length >= 4) {
    res.status(400).json({ error: "Can only compare up to 4 properties" });
    return;
  }
  const already = existing.find(c => c.propertyId === parsed.data.propertyId);
  if (already) {
    res.status(400).json({ error: "Property already in comparison" });
    return;
  }
  const [comp] = await db
    .insert(comparisonsTable)
    .values({ sessionId: parsed.data.sessionId, propertyId: parsed.data.propertyId })
    .returning();
  res.status(201).json({ id: comp.id, sessionId: comp.sessionId, propertyId: comp.propertyId, createdAt: comp.createdAt.toISOString() });
});

router.delete("/comparisons/:id", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = RemoveComparisonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(comparisonsTable).where(eq(comparisonsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
