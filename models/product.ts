/**
 * Product-related type definitions for NLU extraction
 */

export interface ExtractedProduct {
  name: string;
  category: string;
  salePrice: number;
  originalPrice: number | null;
  description?: string;
  confidence: number;
}

export interface ExtractionResult {
  success: boolean;
  data?: ExtractedProduct;
  error?: string;
  rawInput: string;
  timestamp: string;
}

export interface CommandRequest {
  command: string;
  language?: string;
}

export interface CommandResponse {
  success: boolean;
  data?: ExtractedProduct;
  error?: string;
  metadata: {
    timestamp: string;
    requestId: string;
    processingTimeMs: number;
  };
}

export interface AuditLog {
  id: string;
  requestId: string;
  rawInput: string;
  extractedData: ExtractedProduct | null;
  error: string | null;
  confidence: number | null;
  parsingSteps: string[];
  timestamp: string;
  createdAt: Date;
  updatedAt: Date;
}
