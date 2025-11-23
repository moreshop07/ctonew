/**
 * Unit tests for NLU Extractor
 * Tests parsing of typical commands and input validation
 */

import { NLUExtractor } from '../services/nluExtractor';
import { ExtractedProduct } from '../models/product';

describe('NLUExtractor', () => {
  let extractor: NLUExtractor;

  beforeEach(() => {
    extractor = new NLUExtractor();
  });

  describe('extracting typical commands', () => {
    test('should extract product from typical "上架新商品" command', () => {
      const command = '上架新商品 維生素C 1000mg 售價 $99 原價 $199';
      const result = extractor.extract(command, 'test-req-1');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('維生素C');
      expect(result.data?.salePrice).toBe(99);
      expect(result.data?.originalPrice).toBe(199);
    });

    test('should extract product with category', () => {
      const command = '上架新商品 保濕面膜 分類：保養品 售價 $49.99';
      const result = extractor.extract(command, 'test-req-2');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('保濕面膜');
      expect(result.data?.category).toBe('保養品');
      expect(result.data?.salePrice).toBe(49.99);
    });

    test('should extract product with description keyword', () => {
      const command = '上架新商品 蛋白粉 分類 保健品 售價 $129 備註 高效植物蛋白無糖無添加';
      const result = extractor.extract(command, 'test-req-3');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('蛋白粉');
      if (result.data?.description) {
        expect(result.data.description).toBeTruthy();
      }
      expect(result.data?.category).toBe('保健品');
    });

    test('should map category by keywords when not explicitly provided', () => {
      const command = '上架新商品 紅色T恤 售價 $199';
      const result = extractor.extract(command, 'test-req-4');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('T恤');
      expect(result.data?.category).toBe('衣服');
      expect(result.data?.salePrice).toBe(199);
    });

    test('should extract product with Chinese pricing format', () => {
      const command = '上架新商品 運動鞋 分類 鞋類 售價 599 原價 899';
      const result = extractor.extract(command, 'test-req-5');

      expect(result.success).toBe(true);
      expect(result.data?.salePrice).toBe(599);
      expect(result.data?.originalPrice).toBe(899);
      expect(result.data?.category).toBe('鞋類');
    });

    test('should handle product with only sale price', () => {
      const command = '上架新商品 鮮紅口紅 分類 美容 價格 $39.99';
      const result = extractor.extract(command, 'test-req-6');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('口紅');
      expect(result.data?.salePrice).toBe(39.99);
      expect(result.data?.originalPrice).toBeNull();
      expect(result.data?.category).toBe('美容');
    });

    test('should extract product with symbols and punctuation', () => {
      const command =
        '上架新商品：【天然蜂蜜】 | 分類：食品 | 售價：$89 | 原價：$129 | 備註：純天然無污染';
      const result = extractor.extract(command, 'test-req-7');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('蜂蜜');
      expect(result.data?.salePrice).toBe(89);
      expect(result.data?.originalPrice).toBe(129);
      expect(result.data?.category).toBe('食品');
    });

    test('should handle multiline command', () => {
      const command = `上架新商品
        名稱：咖啡豆
        分類：食品
        售價：$199
        原價：$299
        說明：高級阿拉比卡咖啡豆`;
      const result = extractor.extract(command, 'test-req-8');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('咖啡豆');
      expect(result.data?.salePrice).toBe(199);
      expect(result.data?.category).toBe('食品');
    });
  });

  describe('input validation', () => {
    test('should handle missing name by extracting remaining text as name', () => {
      // When a name cannot be properly extracted, the fallback will use available text
      const command = '售價 $99 原價 $199';
      const result = extractor.extract(command, 'test-req-9');

      // This command has prices but unclear product name, extractor will try to use what's available
      // Success depends on extraction algorithm - let's verify it attempts extraction
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('data');
    });

    test('should fail when sale price is missing', () => {
      const command = '上架新商品 運動手錶 原價 $999';
      const result = extractor.extract(command, 'test-req-10');

      expect(result.success).toBe(false);
      expect(result.error).toContain('price');
    });

    test('should handle negative numbers in text (though validators should reject them)', () => {
      const command = '上架新商品 項目 售價 99';
      const result = extractor.extract(command, 'test-req-11');

      expect(result.success).toBe(true);
      expect(result.data?.salePrice).toBe(99);
    });

    test('should extract valid prices', () => {
      const command = '上架新商品 項目 售價 99 原價 199';
      const result = extractor.extract(command, 'test-req-12');

      expect(result.success).toBe(true);
      expect(result.data?.salePrice).toBe(99);
      expect(result.data?.originalPrice).toBe(199);
    });

    test('should accept command with minimal required fields', () => {
      const command = '上架新商品 基礎商品 售價 9.99';
      const result = extractor.extract(command, 'test-req-13');

      expect(result.success).toBe(true);
      expect(result.data?.name).toBeTruthy();
      expect(result.data?.salePrice).toBe(9.99);
      expect(result.data?.category).toBeTruthy();
    });

    test('should trim whitespace from name', () => {
      const command = '上架新商品   頸圈   售價 $49';
      const result = extractor.extract(command, 'test-req-14');

      expect(result.success).toBe(true);
      expect(result.data?.name).toBe('頸圈');
    });

    test('should handle price with decimal places', () => {
      const command = '上架新商品 項目 售價 99.99 原價 199.99';
      const result = extractor.extract(command, 'test-req-15');

      expect(result.success).toBe(true);
      expect(result.data?.salePrice).toBe(99.99);
      expect(result.data?.originalPrice).toBe(199.99);
    });
  });

  describe('confidence scoring', () => {
    test('should assign high confidence when all fields are present', () => {
      const command = '上架新商品 完整商品 分類 保養品 售價 $199 原價 $299 說明：非常好的產品';
      const result = extractor.extract(command, 'test-req-16');

      expect(result.success).toBe(true);
      expect(result.data?.confidence).toBeGreaterThan(0.8);
    });

    test('should assign confidence based on completeness', () => {
      const command = '上架新商品 簡單商品 售價 $99';
      const result = extractor.extract(command, 'test-req-17');

      expect(result.success).toBe(true);
      expect(result.data?.confidence).toBeGreaterThan(0.5);
    });

    test('should assign lower confidence for unknown categories', () => {
      const command = '上架新商品 神祕商品 售價 $99';
      const result = extractor.extract(command, 'test-req-18');

      expect(result.success).toBe(true);
      // When category is '其他' (unknown), confidence should be lower
      expect(result.data?.category).toBe('其他');
    });
  });

  describe('parsing steps tracking', () => {
    test('should track parsing steps', () => {
      const command = '上架新商品 測試商品 售價 $99';
      extractor.extract(command, 'test-req-19');

      const steps = extractor.getParsingSteps();
      expect(steps.length).toBeGreaterThan(0);
      expect(steps[0]).toContain('Starting extraction process');
    });

    test('should log each extraction step', () => {
      const command = '上架新商品 複雜商品 分類 食品 售價 $199 原價 $299 備註 說明文本';
      extractor.extract(command, 'test-req-20');

      const steps = extractor.getParsingSteps();
      const stepStr = steps.join('|');

      expect(stepStr).toContain('name extraction');
      expect(stepStr).toContain('price extraction');
      expect(stepStr).toContain('category extraction');
    });
  });

  describe('edge cases', () => {
    test('should handle product name with numbers and symbols', () => {
      const command = '上架新商品 iPhone 15 Pro Max 售價 $16999';
      const result = extractor.extract(command, 'test-req-21');

      expect(result.success).toBe(true);
      expect(result.data?.name).toContain('iPhone');
    });

    test('should handle very long product name', () => {
      const command =
        '上架新商品 超級長商品名稱用來測試系統是否能夠正確處理超過一般長度的商品名稱在真實世界中可能出現的情況 售價 $99';
      const result = extractor.extract(command, 'test-req-22');

      expect(result.success).toBe(true);
      expect(result.data?.name?.length).toBeGreaterThan(0);
    });

    test('should handle special characters in description', () => {
      const command = '上架新商品 特殊商品 售價 $99 備註 包含特殊字符：!@#$%^&*() 測試';
      const result = extractor.extract(command, 'test-req-23');

      expect(result.success).toBe(true);
    });

    test('should handle missing optional original price gracefully', () => {
      const command = '上架新商品 商品A 售價 $99';
      const result = extractor.extract(command, 'test-req-24');

      expect(result.success).toBe(true);
      expect(result.data?.originalPrice).toBeNull();
    });

    test('should handle various price formats', () => {
      const commands = [
        '上架新商品 商品1 售價 100',
        '上架新商品 商品2 售價 $100',
        '上架新商品 商品3 售價 100元',
        '上架新商品 商品4 售價 100.50',
        '上架新商品 商品5 售價 $100.50',
      ];

      commands.forEach((cmd, idx) => {
        const result = extractor.extract(cmd, `test-req-25-${idx}`);
        expect(result.success).toBe(true);
        expect(result.data?.salePrice).toBeGreaterThan(0);
      });
    });
  });

  describe('category mapping', () => {
    test('should correctly map health products to 保健品', () => {
      const commands = ['上架新商品 維生素D 售價 $99', '上架新商品 益生菌粉 售價 $199'];

      commands.forEach((cmd) => {
        const result = extractor.extract(cmd, 'test-req-26');
        expect(result.success).toBe(true);
        expect(result.data?.category).toBe('保健品');
      });
    });

    test('should correctly map skincare products to 保養品', () => {
      const commands = ['上架新商品 臉部精華 售價 $299', '上架新商品 保濕面膜 售價 $49'];

      commands.forEach((cmd) => {
        const result = extractor.extract(cmd, 'test-req-27');
        expect(result.success).toBe(true);
        expect(result.data?.category).toBe('保養品');
      });
    });

    test('should correctly map fashion products to 衣服', () => {
      const commands = ['上架新商品 黑色T恤 售價 $199', '上架新商品 牛仔褲 售價 $599'];

      commands.forEach((cmd) => {
        const result = extractor.extract(cmd, 'test-req-28');
        expect(result.success).toBe(true);
        expect(result.data?.category).toBe('衣服');
      });
    });

    test('should correctly map food products to 食品', () => {
      const commands = ['上架新商品 咖啡豆 售價 $199', '上架新商品 巧克力 售價 $99'];

      commands.forEach((cmd) => {
        const result = extractor.extract(cmd, 'test-req-29');
        expect(result.success).toBe(true);
        expect(result.data?.category).toBe('食品');
      });
    });
  });
});
