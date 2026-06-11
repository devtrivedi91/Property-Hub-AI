import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, favoritesTable, propertiesTable } from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { AddFavoriteBody, RemoveFavoriteParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/favorites", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const favs = await db
    .select()
    .from(favoritesTable)
    .where(eq(favoritesTable.userId, req.userId!));

  const withProperties = await Promise.all(
    favs.map(async (fav) => {
      const [prop] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, fav.propertyId));
      return {
        id: fav.id,
        userId: fav.userId,
        propertyId: fav.propertyId,
        createdAt: fav.createdAt.toISOString(),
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

router.post("/favorites", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = AddFavoriteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(favoritesTable)
    .where(and(eq(favoritesTable.userId, req.userId!), eq(favoritesTable.propertyId, parsed.data.propertyId)));
  if (existing.length > 0) {
    res.status(400).json({ error: "Already in favorites" });
    return;
  }

  const [fav] = await db
    .insert(favoritesTable)
    .values({ userId: req.userId!, propertyId: parsed.data.propertyId })
    .returning();

  res.status(201).json({ id: fav.id, userId: fav.userId, propertyId: fav.propertyId, createdAt: fav.createdAt.toISOString() });
});

router.delete("/favorites/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = RemoveFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(favoritesTable).where(and(eq(favoritesTable.id, params.data.id), eq(favoritesTable.userId, req.userId!)));
  res.sendStatus(204);
});

export default router;
