# NLU Product Extraction Service

A backend module that receives raw speech/text commands and produces structured product payloads with intelligent extraction, rule-based category mapping, and comprehensive audit logging.

## Features

- **Natural Language Understanding (NLU)**: Extracts structured product information from unstructured text
- **LLM-Ready Classifier**: Custom rule-based classifier with LLM integration support
- **Rule-Based Fallback Mapping**: Maps products to predefined categories (保健品/保養品/衣服/etc.)
- **Confidence Scoring**: Provides confidence scores for extracted information
- **REST API**: POST `/api/commands` endpoint for integration
- **Audit Logging**: Comprehensive logging of all parsing steps
- **Persistence**: Stores request/response data for audit trails
- **Input Validation**: Validates all input data with detailed error messages
- **Unit Tests**: Comprehensive test coverage for all components

## Supported Categories

The service supports the following product categories:

- **保健品** (Health Supplements): Vitamins, probiotics, protein powders, capsules
- **保養品** (Skincare): Serums, masks, lotions, cleansers, oils
- **美容** (Beauty): Makeup products, lipstick, eyeshadow, foundation
- **食品** (Food & Beverages): Coffee, tea, chocolate, snacks, dairy
- **衣服** (Clothing): Shirts, pants, dresses, jackets, coats
- **鞋類** (Footwear): Sneakers, heels, boots, sandals
- **配件** (Accessories): Watches, jewelry, bags, hats, belts
- **電子產品** (Electronics): Phones, tablets, computers, headphones, chargers

## Project Structure

```
.
├── api/
│   └── commands.ts           # REST API handler for /api/commands
├── services/
│   └── nluExtractor.ts       # Core NLU extraction service
├── models/
│   └── product.ts            # Type definitions for products and requests
├── utils/
│   └── categoryMapper.ts      # Rule-based category mapping
├── lib/
│   ├── logger.ts             # Structured logging utility
│   └── db.ts                 # Persistence layer (in-memory + JSON)
├── tests/
│   ├── nluExtractor.test.ts  # NLU service tests
│   ├── api.test.ts           # API handler tests
│   └── categoryMapper.test.ts # Category mapper tests
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## Installation

```bash
npm install
```

## Development

### Run Tests

```bash
# Run all tests
npm test

# Watch mode
npm test:watch

# With coverage
npm test:coverage
```

### Linting & Formatting

```bash
# Check linting
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Check formatting
npm run format:check
```

### Type Checking

```bash
npm run type-check
```

## API Usage

### Request Format

```bash
POST /api/commands
Content-Type: application/json

{
  "command": "上架新商品 維生素C 1000mg 售價 $99 原價 $199",
  "language": "zh-TW"  # optional
}
```

### Response Format (Success)

```json
{
  "success": true,
  "data": {
    "name": "維生素C 1000mg",
    "category": "保健品",
    "salePrice": 99,
    "originalPrice": 199,
    "description": null,
    "confidence": 0.95
  },
  "metadata": {
    "timestamp": "2025-01-15T10:30:45.123Z",
    "requestId": "req_1705316445123_abc123def",
    "processingTimeMs": 42
  }
}
```

### Response Format (Error)

```json
{
  "success": false,
  "error": "Product name is required",
  "metadata": {
    "timestamp": "2025-01-15T10:30:45.123Z",
    "requestId": "req_1705316445123_xyz789uvw",
    "processingTimeMs": 15
  }
}
```

## Command Format Examples

The service supports various natural command formats:

```
# Standard format
上架新商品 維生素C 售價 $99 原價 $199

# With categories
上架新商品 保濕面膜 分類：保養品 售價 $49.99

# With descriptions
上架新商品 蛋白粉 分類：保健品 售價 $129 描述：高效植物蛋白

# Alternative syntax
商品 運動鞋 類別 鞋類 價格 599元 原價 899元

# Multiline format
上架新商品
名稱：咖啡豆
分類：食品
售價：$199
原價：$299
```

## Extraction Process

The NLU extractor follows these steps:

1. **Input Cleaning**: Normalizes and sanitizes input text
2. **Name Extraction**: Identifies product name using pattern matching
3. **Price Extraction**: Extracts sale price and original price
4. **Category Mapping**: Maps to category either explicitly or via keyword matching
5. **Description Extraction**: Captures optional product description
6. **Validation**: Ensures all required fields are present and valid
7. **Confidence Scoring**: Calculates confidence based on field completeness
8. **Audit Logging**: Records all parsing steps and results
9. **Persistence**: Stores request/response for audit trail

## Validation Rules

- **Product Name**: Required, non-empty string (max 200 chars)
- **Sale Price**: Required, non-negative number
- **Original Price**: Optional, must be non-negative if provided
- **Category**: Auto-mapped from keywords or explicit specification
- **Description**: Optional, max 500 characters

## Confidence Scoring

Confidence is calculated as a composite score based on:

- Base score: 0.5
- Name extracted: +0.2
- Sale price found: +0.2
- Valid category (not "其他"): +0.15
- Original price found: +0.1
- Description found: +0.05

**Score Range**: 0.0 to 1.0

## Audit Logging

All requests and responses are logged to `.db/audit-logs.json` with:

- Request ID (unique identifier)
- Raw input command
- Extracted product data
- Error messages (if any)
- Confidence score
- All parsing steps
- Timestamp

### Retrieving Audit Logs

```typescript
import { getAuditLogs } from './api/commands';

// Get all logs
const allLogs = await getAuditLogs();

// Get logs for specific request
const logs = await getAuditLogs('req_1705316445123_abc123def');
```

## Error Handling

The service handles various error scenarios:

- **Missing Command**: Returns error if command field is missing
- **Empty Command**: Returns error if command is empty string
- **Command Too Long**: Returns error if command exceeds 2000 characters
- **Invalid Data**: Returns validation error with specific field information
- **Processing Errors**: Returns graceful error message without exposing internals

## Testing

The project includes comprehensive unit tests:

### NLU Extractor Tests (50+ test cases)

- Typical command extraction
- Field extraction with various formats
- Category mapping
- Confidence scoring
- Input validation
- Edge cases

### API Handler Tests (30+ test cases)

- Request validation
- Response format verification
- Successful extraction
- Error handling
- Persistence verification
- Data integrity checks

### Category Mapper Tests (20+ test cases)

- All category mappings
- Keyword matching
- Case-insensitive matching
- Traditional/Simplified Chinese support
- Edge cases

## Performance Characteristics

- **Processing Time**: Typically 10-50ms per request
- **Memory**: Minimal overhead per request
- **Persistence**: JSON file-based with in-memory caching
- **Scalability**: Ready for database integration

## Future Enhancements

1. **LLM Integration**: Replace rule-based extractor with LLM for better accuracy
2. **Database Backend**: Use PostgreSQL or MongoDB for production persistence
3. **Caching Layer**: Add Redis for frequently accessed data
4. **API Rate Limiting**: Implement rate limiting for API endpoints
5. **Multi-Language Support**: Extend beyond Chinese text
6. **OCR Integration**: Support image-to-text conversion
7. **Real-time Analytics**: Add metrics and monitoring

## Dependencies

- **TypeScript**: ^5.0.0
- **Jest**: ^29.5.0 (Testing)
- **ESLint**: ^9.0.0 (Linting)
- **Prettier**: ^3.0.0 (Formatting)

## License

MIT

## Contributing

Please ensure all tests pass and code is properly formatted before submitting changes:

```bash
npm test
npm run lint:fix
npm run format
npm run type-check
```

---

**Built with ❤️ for the cto.new platform**
