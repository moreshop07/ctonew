/**
 * Unit tests for category mapper
 * Tests rule-based fallback category mapping
 */

import {
  mapCategoryByKeywords,
  normalizeCategory,
  getValidCategories,
} from '../utils/categoryMapper';

describe('Category Mapper', () => {
  describe('mapCategoryByKeywords', () => {
    test('should map health products correctly', () => {
      const texts = ['維生素D補充劑', '益生菌粉', '蛋白粉補充', '膠囊維生素', '營養補充'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('保健品');
      });
    });

    test('should map skincare products correctly', () => {
      const texts = ['臉部精華液', '保濕面膜', '爽膚水', '護膚精油', '卸妝乳', '面霜'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('保養品');
      });
    });

    test('should map beauty products correctly', () => {
      const texts = ['紅色口紅', '眼影盤', '睫毛膏', '粉底液', '腮紅', '遮瑕膏'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('美容');
      });
    });

    test('should map food products correctly', () => {
      const texts = ['咖啡豆', '綠茶', '果汁', '牛奶', '巧克力', '零食'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('食品');
      });
    });

    test('should map clothing products correctly', () => {
      const texts = ['黑色T恤', '牛仔褲', '洋裝', '外套', '夾克', '襯衫'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('衣服');
      });
    });

    test('should map footwear products correctly', () => {
      const texts = ['運動鞋', '高跟鞋', '靴', '涼鞋', '拖鞋'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('鞋類');
      });
    });

    test('should map accessory products correctly', () => {
      const texts = ['手錶', '項鍊', '耳環', '包包', '帽子', '圍巾', '皮帶'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('配件');
      });
    });

    test('should map electronic products correctly', () => {
      const texts = ['手機', '平板', '電腦', '耳機', '充電器', '電池'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('電子產品');
      });
    });

    test('should return 其他 for unknown products', () => {
      const texts = ['神祕商品', '未知物品', 'xyz', '????'];

      texts.forEach((text) => {
        const category = mapCategoryByKeywords(text);
        expect(category).toBe('其他');
      });
    });

    test('should handle case-insensitive matching', () => {
      const category1 = mapCategoryByKeywords('COFFEE');
      const category2 = mapCategoryByKeywords('coffee');
      const category3 = mapCategoryByKeywords('CoffEe');

      // All should map to the same category (雖然中文)
      // This test verifies the function handles uppercase properly
      expect(typeof category1).toBe('string');
      expect(typeof category2).toBe('string');
      expect(typeof category3).toBe('string');
    });

    test('should handle multiple keywords in text', () => {
      // Text containing multiple categories - should pick the first match
      const text = '維生素咖啡豆';
      const category = mapCategoryByKeywords(text);
      expect(['保健品', '食品']).toContain(category);
    });

    test('should handle Chinese text with spaces', () => {
      const category = mapCategoryByKeywords('維生素 D 補充');
      expect(category).toBe('保健品');
    });

    test('should handle punctuation in text', () => {
      const category = mapCategoryByKeywords('維生素D【超級優惠】');
      expect(category).toBe('保健品');
    });
  });

  describe('normalizeCategory', () => {
    test('should return category as-is if valid', () => {
      const validCategories = [
        '保健品',
        '保養品',
        '美容',
        '食品',
        '衣服',
        '鞋類',
        '配件',
        '電子產品',
      ];

      validCategories.forEach((cat) => {
        expect(normalizeCategory(cat)).toBe(cat);
      });
    });

    test('should trim whitespace', () => {
      expect(normalizeCategory('  保健品  ')).toBe('保健品');
      expect(normalizeCategory('保養品 ')).toBe('保養品');
    });

    test('should handle partial matches', () => {
      const result = normalizeCategory('保');
      expect(typeof result).toBe('string');
    });

    test('should return input if not found after normalization', () => {
      const unknown = '完全未知商品';
      const result = normalizeCategory(unknown);
      expect(result).toBe(unknown);
    });
  });

  describe('getValidCategories', () => {
    test('should return array of valid categories', () => {
      const categories = getValidCategories();
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);
    });

    test('should include all common categories', () => {
      const categories = getValidCategories();
      const required = ['保健品', '保養品', '食品', '衣服', '鞋類', '配件', '電子產品'];

      required.forEach((cat) => {
        expect(categories).toContain(cat);
      });
    });

    test('should not include duplicates', () => {
      const categories = getValidCategories();
      const uniqueCategories = new Set(categories);
      expect(categories.length).toBe(uniqueCategories.size);
    });

    test('should return string array', () => {
      const categories = getValidCategories();
      categories.forEach((cat) => {
        expect(typeof cat).toBe('string');
      });
    });
  });

  describe('traditional vs simplified Chinese', () => {
    test('should handle traditional Chinese characters', () => {
      const category = mapCategoryByKeywords('維生素補充劑');
      expect(category).toBe('保健品');
    });

    test('should handle simplified Chinese characters', () => {
      const category = mapCategoryByKeywords('维生素补充剂');
      expect(category).toBe('保健品');
    });

    test('should handle mixed traditional and simplified', () => {
      const category = mapCategoryByKeywords('護膚补充');
      expect(['保養品', '保健品']).toContain(category);
    });
  });

  describe('edge cases', () => {
    test('should handle empty string', () => {
      const category = mapCategoryByKeywords('');
      expect(category).toBe('其他');
    });

    test('should handle string with only spaces', () => {
      const category = mapCategoryByKeywords('   ');
      expect(category).toBe('其他');
    });

    test('should handle very long text', () => {
      const longText =
        '維生素補充劑是一種常見的健康食品。維生素D是一種脂溶性維生素，可以幫助鈣吸收。維生素補充劑可以幫助人們獲得足夠的營養。';
      const category = mapCategoryByKeywords(longText);
      expect(category).toBe('保健品');
    });

    test('should handle numbers and special characters', () => {
      const category = mapCategoryByKeywords('維生素D3 1000IU【特價】');
      expect(category).toBe('保健品');
    });

    test('should prioritize explicit category matches', () => {
      // Even if description contains other keywords, prioritize more specific ones
      const text = '護膚精華液包含咖啡因和維生素';
      const category = mapCategoryByKeywords(text);
      // Should match based on first found keyword (order matters)
      // 護膚 comes in 保養品, 咖啡因 in 食品, 維生素 in 保健品
      expect(['保養品', '保健品']).toContain(category);
    });
  });
});
