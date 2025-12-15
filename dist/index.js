// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/db.ts
import mysql from "mysql2/promise";
var pool = mysql.createPool({
  host: "94.72.106.77",
  port: parseInt(process.env.DATABASE_PORT || "3306"),
  user: "ryzon",
  password: "zain0980",
  database: "ivex",
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  connectTimeout: 1e4
});
async function query(sql, params) {
  const start = Date.now();
  try {
    const [rows] = await pool.query(sql, params);
    const duration = Date.now() - start;
    console.log("Executed query", { sql: sql.substring(0, 50), duration, rowCount: Array.isArray(rows) ? rows.length : 0 });
    return { rows };
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  }
}
async function testConnection() {
  try {
    const result = await query("SELECT NOW() as now");
    console.log("Database connection successful:", result.rows[0]);
    return true;
  } catch (error) {
    console.error("Database connection failed:", error);
    return false;
  }
}

// server/storage.ts
var DatabaseStorage = class {
  async getAllBotConnections() {
    const result = await query(`
      SELECT 
        id, domain, bot_uid as botUid, club_code as clubCode, club_name as clubName,
        status, message, ip_address as ipAddress,
        last_connected as lastConnected, last_disconnected as lastDisconnected,
        last_error as lastError, created_at as createdAt, updated_at as updatedAt,
        connection_count as connectionCount, disconnection_count as disconnectionCount,
        error_count as errorCount
      FROM socket_status
      ORDER BY updated_at DESC
    `);
    return result.rows;
  }
  async searchBotConnections(searchQuery, statusFilter) {
    let sql = `
      SELECT 
        id, domain, bot_uid as botUid, club_code as clubCode, club_name as clubName,
        status, message, ip_address as ipAddress,
        last_connected as lastConnected, last_disconnected as lastDisconnected,
        last_error as lastError, created_at as createdAt, updated_at as updatedAt,
        connection_count as connectionCount, disconnection_count as disconnectionCount,
        error_count as errorCount
      FROM socket_status
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;
    if (searchQuery && searchQuery.trim() !== "") {
      sql += ` AND (
        club_name LIKE ? OR 
        bot_uid LIKE ? OR 
        ip_address LIKE ?
      )`;
      const searchParam = `%${searchQuery}%`;
      params.push(searchParam, searchParam, searchParam);
    }
    if (statusFilter && statusFilter !== "all") {
      sql += ` AND status = ?`;
      params.push(statusFilter);
    }
    sql += " ORDER BY updated_at DESC";
    const result = await query(sql, params);
    return result.rows;
  }
  async getBotConnectionById(id) {
    const result = await query(`
      SELECT 
        id, domain, bot_uid as botUid, club_code as clubCode, club_name as clubName,
        status, message, ip_address as ipAddress,
        last_connected as lastConnected, last_disconnected as lastDisconnected,
        last_error as lastError, created_at as createdAt, updated_at as updatedAt,
        connection_count as connectionCount, disconnection_count as disconnectionCount,
        error_count as errorCount
      FROM socket_status
      WHERE id = ?
    `, [id]);
    return result.rows[0];
  }
};
var storage = new DatabaseStorage();

// server/routes.ts
async function registerRoutes(app2) {
  const isConnected = await testConnection();
  if (!isConnected) {
    console.error("Failed to connect to database. Please check your database configuration.");
  }
  app2.get("/api/bot-connections", async (req, res) => {
    try {
      const searchQuery = req.query.search;
      const statusFilter = req.query.status;
      const connections = await storage.searchBotConnections(searchQuery, statusFilter);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching bot connections:", error);
      res.status(500).json({ error: "Failed to fetch bot connections" });
    }
  });
  app2.get("/api/bot-connections/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID" });
      }
      const connection = await storage.getBotConnectionById(id);
      if (!connection) {
        return res.status(404).json({ error: "Bot connection not found" });
      }
      res.json(connection);
    } catch (error) {
      console.error("Error fetching bot connection:", error);
      res.status(500).json({ error: "Failed to fetch bot connection" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
