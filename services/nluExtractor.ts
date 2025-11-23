/**
 * NLU Extraction Service
 * Extracts structured product information from raw text commands
 */

import { ExtractedProduct, ExtractionResult } from '../models/product';
import { mapCategoryByKeywords, normalizeCategory } from '../utils/categoryMapper';
import { logger } from '../lib/logger';

interface ParsingContext {
  requestId: string;
  steps: string[];
}

export class NLUExtractor {
  private context: ParsingContext = {
    requestId: '',
    steps: [],
  };

  setRequestId(requestId: string): void {
    this.context.requestId = requestId;
  }

  getParsingSteps(): string[] {
    return this.context.steps;
  }

  private addStep(step: string): void {
    this.context.steps.push(step);
    logger.debug(`Parsing step: ${step}`, {}, this.context.requestId);
  }

  private extractName(text: string): { name: string | null; remaining: string } {
    this.addStep('Starting name extraction');

    // Pattern 1: 上架新商品 [name] (common e-commerce command)
    // Look for text between 上架新商品 and the first price/category keyword
    const pattern1 = /上架新商品\s*(.+?)(?=售|現|原|分|類|价|价|类)/;
    const match1 = text.match(pattern1);
    if (match1 && match1[1]) {
      let name = match1[1].trim();
      name = name.replace(/[，,、；;\s]+$/, '');
      if (name && name.length > 0) {
        this.addStep(`Extracted name using pattern 1: "${name}"`);
        return {
          name,
          remaining: text.replace(/上架新商品\s*/, ''),
        };
      }
    }

    // Pattern 2: 商品名稱 [name] or 商品 [name]
    const pattern2 = /(?:商品名稱|商品名|商品)\s*[:：]?\s*([^，,、；;\n]+)/;
    const match2 = text.match(pattern2);
    if (match2 && match2[1]) {
      const name = match2[1].trim();
      this.addStep(`Extracted name using pattern 2: "${name}"`);
      return {
        name,
        remaining: text.replace(pattern2, ''),
      };
    }

    // Pattern 3: First meaningful phrase (stop at obvious delimiters)
    const priceKeywordIndex = text.search(/售|現|原|分|類/);
    let meaningfulPhrase = '';

    if (priceKeywordIndex > 0) {
      meaningfulPhrase = text
        .substring(0, priceKeywordIndex)
        .trim()
        .replace(/^上架新商品\s*/, '')
        .trim();
    } else {
      meaningfulPhrase = text
        .split(/[，,、；;\n(（））|]/)[0]
        .trim()
        .replace(/^上架新商品\s*/, '')
        .trim();
    }

    if (meaningfulPhrase && meaningfulPhrase.length > 0 && meaningfulPhrase.length < 100) {
      this.addStep(`Extracted name from phrase: "${meaningfulPhrase}"`);
      return {
        name: meaningfulPhrase,
        remaining: text,
      };
    }

    this.addStep('Failed to extract name');
    return { name: null, remaining: text };
  }

  private extractPrices(text: string): {
    salePrice: number | null;
    originalPrice: number | null;
    remaining: string;
  } {
    this.addStep('Starting price extraction');
    let remaining = text;
    let salePrice: number | null = null;
    let originalPrice: number | null = null;

    // Pattern 1: 售價 or 价格 or 现价 with currency symbol before or after (most specific)
    const salePattern = /(?:售價|售价|現價|现价|价格|價格)\s*[:：]?\s*[$￥]?\s*(\d+(?:[.,]\d+)?)/;
    const saleMatch = remaining.match(salePattern);
    if (saleMatch) {
      salePrice = parseFloat(saleMatch[1].replace(',', '.'));
      this.addStep(`Extracted sale price: ${salePrice}`);
      remaining = remaining.replace(salePattern, '');
    }

    // Pattern 2: 原價 or 原价 (original price)
    const originalPattern =
      /(?:原價|原价|建議零售價|建议零售价)\s*[:：]?\s*[$￥]?\s*(\d+(?:[.,]\d+)?)/;
    const originalMatch = remaining.match(originalPattern);
    if (originalMatch) {
      originalPrice = parseFloat(originalMatch[1].replace(',', '.'));
      this.addStep(`Extracted original price: ${originalPrice}`);
      remaining = remaining.replace(originalPattern, '');
    }

    // Pattern 3: 價格 or 價 or 价 with standalone number
    if (!salePrice) {
      const altSalePattern = /(?:價格|價|价)\s*[:：]?\s*[$￥]?\s*(\d+(?:[.,]\d+)?)/;
      const altMatch = remaining.match(altSalePattern);
      if (altMatch) {
        salePrice = parseFloat(altMatch[1].replace(',', '.'));
        this.addStep(`Extracted sale price from alt pattern: ${salePrice}`);
        remaining = remaining.replace(altSalePattern, '');
      }
    }

    // Pattern 4: Generic price pattern (number with $ or 元) - as fallback
    if (!salePrice) {
      const genericPattern = /[$￥]?\s*(\d+(?:[.,]\d+)?)\s*(?:元|塊|块|NT|HK|USD|CNY)?/;
      const genericMatch = remaining.match(genericPattern);
      if (genericMatch) {
        salePrice = parseFloat(genericMatch[1].replace(',', '.'));
        this.addStep(`Extracted price from generic pattern: ${salePrice}`);
        remaining = remaining.replace(genericPattern, '');
      }
    }

    if (salePrice === null) {
      this.addStep('Failed to extract sale price');
    }
    if (originalPrice === null) {
      this.addStep('Original price not found (optional)');
    }

    return { salePrice, originalPrice, remaining };
  }

  private extractCategory(text: string): {
    category: string;
    confidence: number;
    remaining: string;
  } {
    this.addStep('Starting category extraction');

    // Pattern 1: 分類 or 分类 or 類別 or 类别
    const categoryPattern =
      /(?:分類|分类|類別|类别|分組|分组|品類|品类)\s*[:：]?\s*([^\n，,、；;]+)/;
    const categoryMatch = text.match(categoryPattern);
    if (categoryMatch && categoryMatch[1]) {
      const category = normalizeCategory(categoryMatch[1].trim());
      this.addStep(`Extracted category from explicit pattern: "${category}"`);
      return {
        category,
        confidence: 0.95,
        remaining: text.replace(categoryPattern, ''),
      };
    }

    // Fallback: use keyword mapping
    const mappedCategory = mapCategoryByKeywords(text);
    this.addStep(`Mapped category from keywords: "${mappedCategory}"`);

    return {
      category: mappedCategory,
      confidence: mappedCategory === '其他' ? 0.5 : 0.85,
      remaining: text,
    };
  }

  private extractDescription(text: string): { description: string | undefined; remaining: string } {
    this.addStep('Starting description extraction');

    // Pattern 1: 描述 or 說明 or 备注
    const descPattern = /(?:描述|說明|说明|備註|备注|备注|備註)\s*[:：]?\s*([^\n]+)/;
    const descMatch = text.match(descPattern);
    if (descMatch && descMatch[1]) {
      const desc = descMatch[1].trim();
      this.addStep(`Extracted description: "${desc}"`);
      return {
        description: desc,
        remaining: text.replace(descPattern, ''),
      };
    }

    // Try to use remaining text if it looks like a description
    const cleanedText = text.replace(/[\s，,、；;\n()（）$\d%]+/g, ' ').trim();

    if (cleanedText && cleanedText.length > 10 && cleanedText.length < 200) {
      this.addStep(`Extracted description from remaining text: "${cleanedText}"`);
      return {
        description: cleanedText,
        remaining: text,
      };
    }

    this.addStep('No description found');
    return { description: undefined, remaining: text };
  }

  private calculateConfidence(extracted: Partial<ExtractedProduct>): number {
    let confidence = 0.5; // base

    if (extracted.name && extracted.name.length > 0) confidence += 0.2;
    if (extracted.salePrice !== null && extracted.salePrice !== undefined) confidence += 0.2;
    if (extracted.category && extracted.category !== '其他') confidence += 0.15;
    if (extracted.originalPrice !== null && extracted.originalPrice !== undefined)
      confidence += 0.1;
    if (extracted.description) confidence += 0.05;

    // Clamp between 0 and 1
    return Math.min(1, Math.max(0, confidence));
  }

  validate(data: Partial<ExtractedProduct>): { valid: boolean; error?: string } {
    if (!data.name || data.name.trim().length === 0) {
      return { valid: false, error: 'Product name is required' };
    }

    if (data.salePrice === null || data.salePrice === undefined) {
      return { valid: false, error: 'Sale price is required' };
    }

    if (typeof data.salePrice !== 'number' || data.salePrice < 0) {
      return { valid: false, error: 'Sale price must be a non-negative number' };
    }

    if (
      data.originalPrice !== null &&
      data.originalPrice !== undefined &&
      (typeof data.originalPrice !== 'number' || data.originalPrice < 0)
    ) {
      return { valid: false, error: 'Original price must be a non-negative number' };
    }

    if (!data.category || data.category.trim().length === 0) {
      return { valid: false, error: 'Category is required' };
    }

    return { valid: true };
  }

  extract(command: string, requestId: string): ExtractionResult {
    this.context = { requestId, steps: [] };
    this.addStep('Starting extraction process');

    const startTime = Date.now();

    try {
      // Clean input
      let text = command.trim();
      this.addStep(`Input text: "${text}"`);

      // Extract in order
      const { name, remaining: afterName } = this.extractName(text);
      const { salePrice, originalPrice, remaining: afterPrices } = this.extractPrices(afterName);
      const {
        category,
        confidence: categoryConfidence,
        remaining: afterCategory,
      } = this.extractCategory(afterPrices);
      const { description } = this.extractDescription(afterCategory);

      // Build extracted data
      const extracted: Partial<ExtractedProduct> = {
        name: name || undefined,
        salePrice: salePrice || undefined,
        originalPrice,
        category,
        description,
      };

      // Validate
      const validation = this.validate(extracted);
      if (!validation.valid) {
        this.addStep(`Validation failed: ${validation.error}`);
        logger.warn(`Extraction validation failed: ${validation.error}`, { command }, requestId);
        return {
          success: false,
          error: validation.error,
          rawInput: command,
          timestamp: new Date().toISOString(),
        };
      }

      // Calculate final confidence
      const finalConfidence = this.calculateConfidence(extracted);
      this.addStep(`Final confidence score: ${finalConfidence.toFixed(2)}`);

      const processingTime = Date.now() - startTime;
      this.addStep(`Processing completed in ${processingTime}ms`);

      logger.info(
        'Extraction successful',
        {
          name: extracted.name,
          category,
          salePrice,
          confidence: finalConfidence,
        },
        requestId
      );

      return {
        success: true,
        data: {
          name: extracted.name!,
          salePrice: extracted.salePrice!,
          originalPrice,
          category,
          description,
          confidence: finalConfidence,
        },
        rawInput: command,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      this.addStep(`Error during extraction: ${errorMsg}`);
      logger.error(`Extraction error: ${errorMsg}`, { command }, requestId);

      return {
        success: false,
        error: `Extraction error: ${errorMsg}`,
        rawInput: command,
        timestamp: new Date().toISOString(),
      };
    }
  }
}

export const nluExtractor = new NLUExtractor();
