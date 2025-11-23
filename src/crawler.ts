import { chromium, Browser, Page } from 'playwright';
import * as cheerio from 'cheerio';
import { config } from './config';
import { logger } from './logger';
import { Product } from './database';

export class Crawler {
  private browser: Browser | null = null;

  async initialize(): Promise<void> {
    logger.info('Initializing browser...');
    this.browser = await chromium.launch({
      headless: config.crawler.headless,
    });
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      logger.info('Browser closed');
    }
  }

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private extractProductId(url: string): string {
    const match = url.match(/\/product\/(\d+)/i) || url.match(/id[=\/](\d+)/i) || url.match(/[?&]p=(\d+)/i);
    if (match) {
      return match[1];
    }
    const hash = url.split('/').filter(Boolean).pop() || '';
    return hash || `url_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private extractWeight(text: string): number | null {
    const patterns = [
      /(\d+(?:\.\d+)?)\s*(?:g|gram|grams|克|公克)/i,
      /(\d+(?:\.\d+)?)\s*(?:kg|kilogram|kilograms|公斤)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        let weight = parseFloat(match[1]);
        if (pattern.source.includes('kg')) {
          weight = weight * 1000;
        }
        return Math.round(weight);
      }
    }

    return null;
  }

  private extractPrice(text: string): number | null {
    const patterns = [
      /(?:NT\$|TWD|NT|[$＄])\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
      /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:元|圓)/i,
      /(\d+(?:,\d{3})*(?:\.\d{2})?)/,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const priceStr = match[1].replace(/,/g, '');
        const price = parseFloat(priceStr);
        if (!isNaN(price) && price > 0) {
          return price;
        }
      }
    }

    return null;
  }

  private parseProductsFromHtml(html: string, baseUrl: string): Product[] {
    const $ = cheerio.load(html);
    const products: Product[] = [];

    const productSelectors = [
      '.product-item',
      '.product',
      '[data-product]',
      '.item',
      'article[itemtype*="Product"]',
      '.goods-item',
      '.list-item',
    ];

    let productElements: cheerio.Cheerio<any> | null = null;
    for (const selector of productSelectors) {
      const elements = $(selector);
      if (elements.length > 0) {
        productElements = elements;
        logger.info({ selector, count: elements.length }, 'Found products with selector');
        break;
      }
    }

    if (!productElements || productElements.length === 0) {
      return products;
    }

    productElements.each((index, element) => {
      try {
        const $el = $(element);

        const titleSelectors = [
          'h3', 'h2', '.title', '.name', '.product-title', '.product-name',
          '[itemprop="name"]', 'a[title]'
        ];
        let name = '';
        for (const sel of titleSelectors) {
          const titleEl = $el.find(sel).first();
          if (titleEl.length > 0) {
            name = titleEl.text().trim() || titleEl.attr('title')?.trim() || '';
            if (name) break;
          }
        }

        if (!name) {
          return;
        }

        if (!/한국|韓國|korea|korean|韓式|韓风|韓風/i.test(name) && 
            !$el.text().match(/한국|韓國|korea|korean/i)) {
          return;
        }

        const linkSelectors = ['a[href*="/product"]', 'a[href*="item"]', 'a'];
        let url = '';
        for (const sel of linkSelectors) {
          const link = $el.find(sel).first().attr('href');
          if (link) {
            url = link.startsWith('http') ? link : new URL(link, baseUrl).href;
            break;
          }
        }

        if (!url) {
          url = baseUrl;
        }

        const productId = this.extractProductId(url);

        const fullText = $el.text();
        const weight = this.extractWeight(fullText);

        const priceSelectors = [
          '.price', '.amount', '[itemprop="price"]', '.product-price',
          '.cost', 'span[class*="price"]', '.money'
        ];
        let price: number | null = null;
        for (const sel of priceSelectors) {
          const priceEl = $el.find(sel).first();
          if (priceEl.length > 0) {
            price = this.extractPrice(priceEl.text());
            if (price) break;
          }
        }

        if (!price) {
          price = this.extractPrice(fullText);
        }

        if (!price || price <= 0) {
          logger.warn({ name, url }, 'Product missing valid price, skipping');
          return;
        }

        products.push({
          id: productId,
          name,
          weight_grams: weight,
          price,
          url,
        });

        logger.debug({ product: { id: productId, name, weight, price } }, 'Parsed product');
      } catch (error) {
        logger.warn({ error, index }, 'Failed to parse product element');
      }
    });

    return products;
  }

  async crawlPage(url: string): Promise<Product[]> {
    if (!this.browser) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    const page = await this.browser.newPage({
      userAgent: config.crawler.userAgent,
    });

    try {
      logger.info({ url }, 'Crawling page');

      await page.goto(url, {
        waitUntil: 'networkidle',
        timeout: 60000,
      });

      await this.delay(1000);

      const html = await page.content();
      const products = this.parseProductsFromHtml(html, url);

      logger.info({ url, count: products.length }, 'Extracted products from page');

      return products;
    } catch (error) {
      logger.error({ error, url }, 'Failed to crawl page');
      throw error;
    } finally {
      await page.close();
    }
  }

  async crawlKoreanProducts(): Promise<Product[]> {
    const allProducts: Product[] = [];
    const targetUrl = config.crawler.targetUrl;

    try {
      const searchUrls = [
        `${targetUrl}`,
        `${targetUrl}/search?q=korea`,
        `${targetUrl}/search?q=korean`,
        `${targetUrl}/search?q=한국`,
        `${targetUrl}/search?q=韓國`,
        `${targetUrl}/products`,
        `${targetUrl}/collections/korean`,
      ];

      for (const url of searchUrls) {
        try {
          logger.info({ url }, 'Attempting to crawl URL');
          const products = await this.crawlPage(url);
          
          for (const product of products) {
            const existing = allProducts.find(p => p.id === product.id);
            if (!existing) {
              allProducts.push(product);
            }
          }

          await this.delay(config.crawler.delayMs);
        } catch (error) {
          logger.warn({ error, url }, 'Failed to crawl URL, continuing with next');
        }
      }

      logger.info({ totalProducts: allProducts.length }, 'Crawling completed');
      return allProducts;
    } catch (error) {
      logger.error({ error }, 'Critical error during crawling');
      throw error;
    }
  }
}
