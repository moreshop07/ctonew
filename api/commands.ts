/**
 * API handler for /api/commands endpoint
 * Processes raw speech/text commands and returns structured product payloads
 *
 * This is a mock handler that can be integrated with Next.js API routes
 */

import { CommandRequest, CommandResponse, AuditLog, ExtractedProduct } from '../models/product';
import { nluExtractor } from '../services/nluExtractor';
import { db } from '../lib/db';
import { logger } from '../lib/logger';

function generateRequestId(): string {
  // Generate a unique request ID using timestamp and random string
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

async function validateRequest(
  body: unknown
): Promise<{ valid: boolean; error?: string; data?: CommandRequest }> {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object' };
  }

  const req = body as Record<string, unknown>;

  if (!req.command || typeof req.command !== 'string') {
    return { valid: false, error: 'Command field is required and must be a string' };
  }

  if (req.command.trim().length === 0) {
    return { valid: false, error: 'Command cannot be empty' };
  }

  if (req.command.length > 2000) {
    return { valid: false, error: 'Command is too long (max 2000 characters)' };
  }

  return {
    valid: true,
    data: {
      command: req.command,
      language: req.language as string | undefined,
    },
  };
}

export async function handleCommandRequest(body: unknown): Promise<CommandResponse> {
  const startTime = Date.now();
  const requestId = generateRequestId();

  logger.info('Received command request', {}, requestId);

  // Validate request
  const validation = await validateRequest(body);
  if (!validation.valid) {
    logger.warn(`Request validation failed: ${validation.error}`, {}, requestId);
    return {
      success: false,
      error: validation.error,
      metadata: {
        timestamp: new Date().toISOString(),
        requestId,
        processingTimeMs: Date.now() - startTime,
      },
    };
  }

  const request = validation.data!;

  try {
    // Extract product information using NLU
    const extractionResult = nluExtractor.extract(request.command, requestId);
    const parsingSteps = nluExtractor.getParsingSteps();

    // Create audit log
    const auditLog: AuditLog = {
      id: requestId,
      requestId,
      rawInput: request.command,
      extractedData: extractionResult.success ? extractionResult.data! : null,
      error: extractionResult.error || null,
      confidence: extractionResult.success ? extractionResult.data?.confidence || 0 : null,
      parsingSteps,
      timestamp: extractionResult.timestamp,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Persist audit log
    try {
      await db.initialize();
      await db.saveAuditLog(auditLog);
      logger.info('Audit log persisted', { auditLogId: requestId }, requestId);
    } catch (dbError) {
      logger.warn(
        'Failed to persist audit log',
        {
          error: dbError instanceof Error ? dbError.message : String(dbError),
        },
        requestId
      );
      // Don't fail the request if database save fails
    }

    // Return response
    const processingTime = Date.now() - startTime;

    if (extractionResult.success) {
      logger.info(
        'Command processed successfully',
        {
          processingTimeMs: processingTime,
        },
        requestId
      );

      return {
        success: true,
        data: extractionResult.data,
        metadata: {
          timestamp: extractionResult.timestamp,
          requestId,
          processingTimeMs: processingTime,
        },
      };
    } else {
      logger.warn(
        `Command processing failed: ${extractionResult.error}`,
        {
          processingTimeMs: processingTime,
        },
        requestId
      );

      return {
        success: false,
        error: extractionResult.error,
        metadata: {
          timestamp: extractionResult.timestamp,
          requestId,
          processingTimeMs: processingTime,
        },
      };
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    logger.error(
      `Unexpected error processing command: ${errorMsg}`,
      {
        error: errorMsg,
      },
      requestId
    );

    return {
      success: false,
      error: `Internal server error: ${errorMsg}`,
      metadata: {
        timestamp: new Date().toISOString(),
        requestId,
        processingTimeMs: Date.now() - startTime,
      },
    };
  }
}

export async function getAuditLogs(requestId?: string): Promise<AuditLog[]> {
  try {
    await db.initialize();

    if (requestId) {
      return await db.getAuditLogsByRequestId(requestId);
    } else {
      return await db.getAllAuditLogs();
    }
  } catch (error) {
    logger.error('Failed to retrieve audit logs', {
      error: error instanceof Error ? error.message : String(error),
    });
    return [];
  }
}
