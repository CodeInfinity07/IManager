import { type BotConnection } from "@shared/schema";
import { query } from "./db";

export interface IdTokenData {
  accessToken?: string | null;
  duid?: string | null;
  idfa?: string | null;
  tokenName?: string | null;
  snuid?: string | null;
  email?: string | null;
  deviceToken?: string | null;
}

export interface IStorage {
  getAllBotConnections(): Promise<BotConnection[]>;
  searchBotConnections(searchQuery?: string, statusFilter?: string): Promise<BotConnection[]>;
  getBotConnectionById(id: number): Promise<BotConnection | undefined>;
  updateIdTokens(id: number, tokens: IdTokenData): Promise<boolean>;
  updateIsActive(id: number, isActive: boolean): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getAllBotConnections(): Promise<BotConnection[]> {
    const result = await query(`
      SELECT 
        id, domain, bot_uid as botUid, club_code as clubCode, club_name as clubName,
        status, message, ip_address as ipAddress,
        last_connected as lastConnected, last_disconnected as lastDisconnected,
        last_error as lastError, created_at as createdAt, updated_at as updatedAt,
        connection_count as connectionCount, disconnection_count as disconnectionCount,
        error_count as errorCount,
        access_token as accessToken, duid, idfa, token_name as tokenName,
        snuid, email, device_token as deviceToken,
        COALESCE(is_active, 1) as isActive
      FROM socket_status
      ORDER BY updated_at DESC
    `);
    return result.rows;
  }

  async searchBotConnections(searchQuery?: string, statusFilter?: string): Promise<BotConnection[]> {
    let sql = `
      SELECT 
        id, domain, bot_uid as botUid, club_code as clubCode, club_name as clubName,
        status, message, ip_address as ipAddress,
        last_connected as lastConnected, last_disconnected as lastDisconnected,
        last_error as lastError, created_at as createdAt, updated_at as updatedAt,
        connection_count as connectionCount, disconnection_count as disconnectionCount,
        error_count as errorCount,
        access_token as accessToken, duid, idfa, token_name as tokenName,
        snuid, email, device_token as deviceToken,
        COALESCE(is_active, 1) as isActive
      FROM socket_status
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (searchQuery && searchQuery.trim() !== '') {
      sql += ` AND (
        club_name LIKE ? OR 
        bot_uid LIKE ? OR 
        ip_address LIKE ?
      )`;
      const searchParam = `%${searchQuery}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    if (statusFilter && statusFilter !== 'all') {
      sql += ` AND status = ?`;
      params.push(statusFilter);
    }

    sql += ' ORDER BY updated_at DESC';

    const result = await query(sql, params);
    return result.rows;
  }

  async getBotConnectionById(id: number): Promise<BotConnection | undefined> {
    const result = await query(`
      SELECT 
        id, domain, bot_uid as botUid, club_code as clubCode, club_name as clubName,
        status, message, ip_address as ipAddress,
        last_connected as lastConnected, last_disconnected as lastDisconnected,
        last_error as lastError, created_at as createdAt, updated_at as updatedAt,
        connection_count as connectionCount, disconnection_count as disconnectionCount,
        error_count as errorCount,
        access_token as accessToken, duid, idfa, token_name as tokenName,
        snuid, email, device_token as deviceToken,
        COALESCE(is_active, 1) as isActive
      FROM socket_status
      WHERE id = ?
    `, [id]);
    
    return result.rows[0];
  }

  async updateIdTokens(id: number, tokens: IdTokenData): Promise<boolean> {
    try {
      await query(`
        UPDATE socket_status 
        SET 
          access_token = ?,
          duid = ?,
          idfa = ?,
          token_name = ?,
          snuid = ?,
          email = ?,
          device_token = ?
        WHERE id = ?
      `, [
        tokens.accessToken || null,
        tokens.duid || null,
        tokens.idfa || null,
        tokens.tokenName || null,
        tokens.snuid || null,
        tokens.email || null,
        tokens.deviceToken || null,
        id
      ]);
      return true;
    } catch (error) {
      console.error('Error updating ID tokens:', error);
      return false;
    }
  }

  async updateIsActive(id: number, isActive: boolean): Promise<boolean> {
    try {
      await query(`
        UPDATE socket_status 
        SET is_active = ?
        WHERE id = ?
      `, [isActive ? 1 : 0, id]);
      return true;
    } catch (error) {
      console.error('Error updating is_active:', error);
      return false;
    }
  }
}

export const storage = new DatabaseStorage();
