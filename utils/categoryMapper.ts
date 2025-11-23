/**
 * Rule-based category mapper for Chinese product categories
 * Provides fallback mapping when LLM classification is uncertain
 */

const CATEGORY_KEYWORDS = {
  保健品: [
    '保健',
    '維生素',
    '维生素',
    '補充',
    '补充',
    '營養',
    '营养',
    '益生菌',
    '蛋白粉',
    '膠囊',
    '胶囊',
    '錠劑',
    '锭剂',
  ],
  保養品: [
    '保養',
    '保养',
    '護膚',
    '护肤',
    '面膜',
    '精華',
    '精华',
    '精油',
    '乳液',
    '乳霜',
    '霜',
    '露',
    '水',
    '爽膚',
    '爽肤',
    '卸妝',
    '卸妆',
    '護理',
    '护理',
  ],
  美容: [
    '美容',
    '美妝',
    '美妆',
    '彩妝',
    '彩妆',
    '口紅',
    '口红',
    '唇膏',
    '眼影',
    '睫毛膏',
    '粉底',
    '腮紅',
    '腮红',
    '遮瑕',
  ],
  食品: [
    '食品',
    '食物',
    '飲食',
    '饮食',
    '飲品',
    '饮品',
    '飲料',
    '饮料',
    '咖啡',
    '茶',
    '果汁',
    '牛奶',
    '乳製品',
    '乳制品',
    '巧克力',
    '零食',
    '果乾',
    '果干',
  ],
  衣服: [
    '衣服',
    '衣著',
    '衣着',
    '服飾',
    '服饰',
    '衣物',
    '上衣',
    '褲子',
    '裤子',
    '洋裝',
    '洋装',
    '連衣裙',
    '连衣裙',
    '外套',
    '夾克',
    '夹克',
    '襯衫',
    '衬衫',
    'T恤',
    '牛仔褲',
    '牛仔裤',
  ],
  鞋類: ['鞋', '運動鞋', '运动鞋', '靴', '涼鞋', '凉鞋', '拖鞋', '高跟鞋', '慢跑鞋'],
  配件: [
    '配件',
    '手錶',
    '手表',
    '手環',
    '手环',
    '項鍊',
    '项链',
    '耳環',
    '耳环',
    '包包',
    '皮包',
    '帽子',
    '圍巾',
    '围巾',
    '手套',
    '皮帶',
    '皮带',
    '襪子',
    '袜子',
  ],
  電子產品: [
    '電子',
    '电子',
    '手機',
    '手机',
    '平板',
    '電腦',
    '电脑',
    '耳機',
    '耳机',
    '充電器',
    '充电器',
    '電池',
    '电池',
    '遙控',
    '遥控',
  ],
};

export function mapCategoryByKeywords(text: string): string {
  // Check each category's keywords
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      // Check both the original text and lowercase version (for English/numbers)
      if (text.includes(keyword) || text.toLowerCase().includes(keyword.toLowerCase())) {
        return category;
      }
    }
  }

  // Default fallback
  return '其他';
}

export function normalizeCategory(category: string): string {
  // Normalize category names (remove spaces, convert to traditional Chinese variants if needed)
  const normalized = category.trim();

  // Check if category exists in our mapping
  if (CATEGORY_KEYWORDS[normalized as keyof typeof CATEGORY_KEYWORDS]) {
    return normalized;
  }

  // If not in our list, try to find similar one by checking if keywords match
  for (const [categoryKey, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.includes(normalized)) {
      return categoryKey;
    }
  }

  // Also try partial matching
  for (const categoryKey of Object.keys(CATEGORY_KEYWORDS)) {
    if (categoryKey.includes(normalized) || normalized.includes(categoryKey)) {
      return categoryKey;
    }
  }

  return normalized;
}

export function getValidCategories(): string[] {
  return Object.keys(CATEGORY_KEYWORDS);
}
