import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  propertyType: text("property_type").notNull(),
  bhk: integer("bhk"),
  carpetArea: integer("carpet_area"),
  superBuiltArea: integer("super_built_area"),
  address: text("address"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  amenities: text("amenities").array().notNull().default([]),
  images: text("images").array().notNull().default([]),
  agentId: integer("agent_id"),
  agentName: text("agent_name"),
  agentPhone: text("agent_phone"),
  furnished: text("furnished"),
  parking: boolean("parking"),
  isFeatured: boolean("is_featured").notNull().default(false),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
