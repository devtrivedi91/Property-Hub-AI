import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, propertiesTable, siteVisitsTable, chatMessagesTable } from "@workspace/db";
import { optionalAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/analytics/dashboard", optionalAuth, async (_req, res): Promise<void> => {
  const [users, properties, visits, aiMessages] = await Promise.all([
    db.select().from(usersTable),
    db.select().from(propertiesTable),
    db.select().from(siteVisitsTable),
    db.select().from(chatMessagesTable).then(msgs => msgs.filter(m => m.role === "user")),
  ]);

  const agents = users.filter(u => u.role === "agent");

  const recentActivity = [
    ...users.slice(-3).map(u => ({
      type: "user_joined",
      description: `${u.name ?? u.email} joined as ${u.role}`,
      createdAt: u.createdAt.toISOString(),
    })),
    ...visits.slice(-3).map(v => ({
      type: "visit_booked",
      description: `Site visit booked for property #${v.propertyId}`,
      createdAt: v.createdAt.toISOString(),
    })),
    ...properties.slice(-2).map(p => ({
      type: "property_listed",
      description: `New listing: ${p.title} in ${p.city}`,
      createdAt: p.createdAt.toISOString(),
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  res.json({
    totalUsers: users.length,
    totalProperties: properties.length,
    totalAgents: agents.length,
    totalVisits: visits.length,
    totalAiMessages: aiMessages.length,
    recentActivity,
  });
});

router.get("/analytics/agent", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const agentId = req.userId;
  let listings = await db.select().from(propertiesTable);
  if (agentId) {
    listings = listings.filter(p => p.agentId === agentId);
  }

  const visits = await db.select().from(siteVisitsTable);
  const agentVisits = agentId ? visits.filter(v => listings.some(p => p.id === v.propertyId)) : visits;

  const monthlyCounts: Record<string, number> = {};
  for (const v of agentVisits) {
    const month = v.createdAt.toISOString().slice(0, 7);
    monthlyCounts[month] = (monthlyCounts[month] ?? 0) + 1;
  }
  const monthlyVisits = Object.entries(monthlyCounts)
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6);

  res.json({
    totalListings: listings.length,
    activeListings: listings.filter(p => p.status === "active").length,
    totalLeads: agentVisits.length,
    pendingVisits: agentVisits.filter(v => v.status === "pending").length,
    confirmedVisits: agentVisits.filter(v => v.status === "confirmed").length,
    monthlyVisits,
  });
});

export default router;
