import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { testConnection } from "./db";

export async function registerRoutes(app: Express): Promise<Server> {
  // Test database connection on startup
  const isConnected = await testConnection();
  if (!isConnected) {
    console.error('Failed to connect to database. Please check your database configuration.');
  }

  // Get all bot connections with optional search and filter
  app.get("/api/bot-connections", async (req, res) => {
    try {
      const searchQuery = req.query.search as string | undefined;
      const statusFilter = req.query.status as string | undefined;

      const connections = await storage.searchBotConnections(searchQuery, statusFilter);
      res.json(connections);
    } catch (error) {
      console.error('Error fetching bot connections:', error);
      res.status(500).json({ error: 'Failed to fetch bot connections' });
    }
  });

  // Get a single bot connection by ID
  app.get("/api/bot-connections/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
      }

      const connection = await storage.getBotConnectionById(id);
      if (!connection) {
        return res.status(404).json({ error: 'Bot connection not found' });
      }

      res.json(connection);
    } catch (error) {
      console.error('Error fetching bot connection:', error);
      res.status(500).json({ error: 'Failed to fetch bot connection' });
    }
  });

  // Update ID tokens for a bot connection
  app.put("/api/bot-connections/:id/tokens", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
      }

      const { accessToken, duid, idfa, tokenName, snuid, email, deviceToken } = req.body;

      const success = await storage.updateIdTokens(id, {
        accessToken,
        duid,
        idfa,
        tokenName,
        snuid,
        email,
        deviceToken
      });

      if (success) {
        res.json({ message: 'ID tokens updated successfully' });
      } else {
        res.status(500).json({ error: 'Failed to update ID tokens' });
      }
    } catch (error) {
      console.error('Error updating ID tokens:', error);
      res.status(500).json({ error: 'Failed to update ID tokens' });
    }
  });

  // Update is_active status for a bot connection
  app.patch("/api/bot-connections/:id/active", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
      }

      const { isActive } = req.body;
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ error: 'isActive must be a boolean' });
      }

      const success = await storage.updateIsActive(id, isActive);

      if (success) {
        res.json({ message: 'Status updated successfully', isActive });
      } else {
        res.status(500).json({ error: 'Failed to update status' });
      }
    } catch (error) {
      console.error('Error updating is_active:', error);
      res.status(500).json({ error: 'Failed to update status' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
