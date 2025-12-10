import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import {
  CreateProductSchema,
  UpdateProductSchema,
  CreateTabSchema,
  AddTabItemSchema,
} from "@/shared/types";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

app.use("/*", cors());

// Auth endpoints
app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// User profile endpoints
const UpdateProfileSchema = z.object({
  role: z.enum(["seller", "client"]).optional(),
  phone: z.string().optional(),
});

app.get("/api/profile", authMiddleware, async (c) => {
  const db = c.env.DB;
  const user = c.get("user")!;

  const profile = await db
    .prepare("SELECT * FROM user_profiles WHERE user_id = ?")
    .bind(user.id)
    .first();

  if (!profile) {
    return c.json({
      user_id: user.id,
      role: null,
      phone: null,
      email: user.email,
      name: user.google_user_data.name,
      picture: user.google_user_data.picture,
    });
  }

  return c.json({
    ...profile,
    email: user.email,
    name: user.google_user_data.name,
    picture: user.google_user_data.picture,
  });
});

app.patch("/api/profile", authMiddleware, zValidator("json", UpdateProfileSchema), async (c) => {
  const db = c.env.DB;
  const user = c.get("user")!;
  const data = c.req.valid("json");

  const existing = await db
    .prepare("SELECT * FROM user_profiles WHERE user_id = ?")
    .bind(user.id)
    .first();

  if (!existing) {
    // Create profile
    await db
      .prepare("INSERT INTO user_profiles (user_id, role, phone) VALUES (?, ?, ?)")
      .bind(user.id, data.role || "client", data.phone || null)
      .run();
  } else {
    // Update profile
    const updates: string[] = [];
    const values: any[] = [];

    if (data.role !== undefined) {
      updates.push("role = ?");
      values.push(data.role);
    }
    if (data.phone !== undefined) {
      updates.push("phone = ?");
      values.push(data.phone);
    }

    if (updates.length > 0) {
      updates.push("updated_at = CURRENT_TIMESTAMP");
      values.push(user.id);

      await db
        .prepare(`UPDATE user_profiles SET ${updates.join(", ")} WHERE user_id = ?`)
        .bind(...values)
        .run();
    }
  }

  const profile = await db
    .prepare("SELECT * FROM user_profiles WHERE user_id = ?")
    .bind(user.id)
    .first();

  return c.json({
    ...profile,
    email: user.email,
    name: user.google_user_data.name,
    picture: user.google_user_data.picture,
  });
});

// Products endpoints
app.get("/api/products", async (c) => {
  const db = c.env.DB;
  const products = await db
    .prepare("SELECT * FROM products ORDER BY category, name")
    .all();
  return c.json(products.results);
});

app.get("/api/products/:id", async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  const product = await db
    .prepare("SELECT * FROM products WHERE id = ?")
    .bind(id)
    .first();
  
  if (!product) {
    return c.json({ error: "Produto não encontrado" }, 404);
  }
  
  return c.json(product);
});

app.post("/api/products", authMiddleware, zValidator("json", CreateProductSchema), async (c) => {
  const db = c.env.DB;
  const data = c.req.valid("json");
  
  const result = await db
    .prepare(
      "INSERT INTO products (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(
      data.name,
      data.description || null,
      data.price,
      data.category || null,
      data.image_url || null
    )
    .run();
  
  const product = await db
    .prepare("SELECT * FROM products WHERE id = ?")
    .bind(result.meta.last_row_id)
    .first();
  
  return c.json(product, 201);
});

app.patch("/api/products/:id", authMiddleware, zValidator("json", UpdateProductSchema), async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  const data = c.req.valid("json");
  
  const updates: string[] = [];
  const values: any[] = [];
  
  if (data.name !== undefined) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.description !== undefined) {
    updates.push("description = ?");
    values.push(data.description);
  }
  if (data.price !== undefined) {
    updates.push("price = ?");
    values.push(data.price);
  }
  if (data.category !== undefined) {
    updates.push("category = ?");
    values.push(data.category);
  }
  if (data.image_url !== undefined) {
    updates.push("image_url = ?");
    values.push(data.image_url);
  }
  
  if (updates.length === 0) {
    return c.json({ error: "Nenhum campo para atualizar" }, 400);
  }
  
  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(id);
  
  await db
    .prepare(`UPDATE products SET ${updates.join(", ")} WHERE id = ?`)
    .bind(...values)
    .run();
  
  const product = await db
    .prepare("SELECT * FROM products WHERE id = ?")
    .bind(id)
    .first();
  
  return c.json(product);
});

app.delete("/api/products/:id", authMiddleware, async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  await db.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
  
  return c.json({ success: true });
});

app.patch("/api/products/:id/toggle", authMiddleware, async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  await db
    .prepare("UPDATE products SET is_available = NOT is_available, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(id)
    .run();
  
  const product = await db
    .prepare("SELECT * FROM products WHERE id = ?")
    .bind(id)
    .first();
  
  return c.json(product);
});

// Tabs endpoints
app.get("/api/tabs", authMiddleware, async (c) => {
  const db = c.env.DB;
  const user = c.get("user")!;
  const isOpen = c.req.query("is_open");
  
  // Get user profile to check role
  const profile = await db
    .prepare("SELECT role FROM user_profiles WHERE user_id = ?")
    .bind(user.id)
    .first<{ role: string }>();
  
  let query = "SELECT * FROM tabs";
  const params: any[] = [];
  const conditions: string[] = [];
  
  // Clients can only see their own tabs
  if (profile && profile.role === "client") {
    conditions.push("user_id = ?");
    params.push(user.id);
  }
  
  if (isOpen !== undefined) {
    conditions.push("is_open = ?");
    params.push(isOpen === "true" ? 1 : 0);
  }
  
  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }
  
  query += " ORDER BY opened_at DESC";
  
  const tabs = await db.prepare(query).bind(...params).all();
  return c.json(tabs.results);
});

app.get("/api/tabs/:id", authMiddleware, async (c) => {
  const db = c.env.DB;
  const user = c.get("user")!;
  const id = c.req.param("id");
  
  const tab = await db
    .prepare("SELECT * FROM tabs WHERE id = ?")
    .bind(id)
    .first<{ user_id: string | null }>();
  
  if (!tab) {
    return c.json({ error: "Comanda não encontrada" }, 404);
  }
  
  // Get user profile to check role
  const profile = await db
    .prepare("SELECT role FROM user_profiles WHERE user_id = ?")
    .bind(user.id)
    .first<{ role: string }>();
  
  // Clients can only access their own tabs
  if (profile && profile.role === "client" && tab.user_id !== user.id) {
    return c.json({ error: "Acesso negado" }, 403);
  }
  
  return c.json(tab);
});

app.post("/api/tabs", authMiddleware, zValidator("json", CreateTabSchema), async (c) => {
  const db = c.env.DB;
  const user = c.get("user")!;
  const data = c.req.valid("json");
  
  const result = await db
    .prepare("INSERT INTO tabs (table_number, customer_name, user_id) VALUES (?, ?, ?)")
    .bind(data.table_number, data.customer_name || null, user.id)
    .run();
  
  const tab = await db
    .prepare("SELECT * FROM tabs WHERE id = ?")
    .bind(result.meta.last_row_id)
    .first();
  
  return c.json(tab, 201);
});

app.post("/api/tabs/:id/close", authMiddleware, async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  await db
    .prepare("UPDATE tabs SET is_open = 0, closed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(id)
    .run();
  
  const tab = await db
    .prepare("SELECT * FROM tabs WHERE id = ?")
    .bind(id)
    .first();
  
  return c.json(tab);
});

// Tab items endpoints
app.get("/api/tabs/:id/items", authMiddleware, async (c) => {
  const db = c.env.DB;
  const user = c.get("user")!;
  const tabId = c.req.param("id");
  
  // Get tab to verify access
  const tab = await db
    .prepare("SELECT user_id FROM tabs WHERE id = ?")
    .bind(tabId)
    .first<{ user_id: string | null }>();
  
  if (!tab) {
    return c.json({ error: "Comanda não encontrada" }, 404);
  }
  
  // Get user profile to check role
  const profile = await db
    .prepare("SELECT role FROM user_profiles WHERE user_id = ?")
    .bind(user.id)
    .first<{ role: string }>();
  
  // Clients can only access items from their own tabs
  if (profile && profile.role === "client" && tab.user_id !== user.id) {
    return c.json({ error: "Acesso negado" }, 403);
  }
  
  const items = await db
    .prepare(`
      SELECT 
        ti.*,
        p.name as product_name,
        p.category as product_category
      FROM tab_items ti
      JOIN products p ON ti.product_id = p.id
      WHERE ti.tab_id = ?
      ORDER BY ti.created_at DESC
    `)
    .bind(tabId)
    .all();
  
  return c.json(items.results);
});

app.post("/api/tabs/:id/items", authMiddleware, zValidator("json", AddTabItemSchema), async (c) => {
  const db = c.env.DB;
  const user = c.get("user")!;
  const tabId = c.req.param("id");
  const data = c.req.valid("json");
  
  // Get tab to verify access
  const tab = await db
    .prepare("SELECT user_id FROM tabs WHERE id = ?")
    .bind(tabId)
    .first<{ user_id: string | null }>();
  
  if (!tab) {
    return c.json({ error: "Comanda não encontrada" }, 404);
  }
  
  // Get user profile to check role
  const profile = await db
    .prepare("SELECT role FROM user_profiles WHERE user_id = ?")
    .bind(user.id)
    .first<{ role: string }>();
  
  // Clients can only add items to their own tabs
  if (profile && profile.role === "client" && tab.user_id !== user.id) {
    return c.json({ error: "Acesso negado" }, 403);
  }
  
  // Get product price
  const product = await db
    .prepare("SELECT price FROM products WHERE id = ?")
    .bind(data.product_id)
    .first<{ price: number }>();
  
  if (!product) {
    return c.json({ error: "Produto não encontrado" }, 404);
  }
  
  const subtotal = product.price * data.quantity;
  
  // Add item
  await db
    .prepare(
      "INSERT INTO tab_items (tab_id, product_id, quantity, unit_price, subtotal, notes) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .bind(tabId, data.product_id, data.quantity, product.price, subtotal, data.notes || null)
    .run();
  
  // Update tab total
  await db
    .prepare("UPDATE tabs SET total = total + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(subtotal, tabId)
    .run();
  
  // Get updated items
  const items = await db
    .prepare(`
      SELECT 
        ti.*,
        p.name as product_name,
        p.category as product_category
      FROM tab_items ti
      JOIN products p ON ti.product_id = p.id
      WHERE ti.tab_id = ?
      ORDER BY ti.created_at DESC
    `)
    .bind(tabId)
    .all();
  
  return c.json(items.results);
});

app.delete("/api/tabs/:tabId/items/:itemId", authMiddleware, async (c) => {
  const db = c.env.DB;
  const tabId = c.req.param("tabId");
  const itemId = c.req.param("itemId");
  
  // Get item subtotal
  const item = await db
    .prepare("SELECT subtotal FROM tab_items WHERE id = ? AND tab_id = ?")
    .bind(itemId, tabId)
    .first<{ subtotal: number }>();
  
  if (!item) {
    return c.json({ error: "Item não encontrado" }, 404);
  }
  
  // Delete item
  await db
    .prepare("DELETE FROM tab_items WHERE id = ?")
    .bind(itemId)
    .run();
  
  // Update tab total
  await db
    .prepare("UPDATE tabs SET total = total - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(item.subtotal, tabId)
    .run();
  
  return c.json({ success: true });
});

export default app;
