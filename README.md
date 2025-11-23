# Yueyue Reference Image Generator

Generate high-quality reference images of the character **Yueyue (月月)** using AI-powered image generation APIs.

## Project Overview

This project provides tools and documentation for creating and maintaining consistent visual references for Yueyue, a Taiwan mixed-breed dog character. The generated reference image serves as the standard for all future scene generation, animations, and media production.

## Quick Start

### Prerequisites
- Node.js 18.0.0 or higher
- OpenAI API key with DALL-E 3 access (or SORA access for video frames)

### Setup

1. **Clone or initialize the project**
   ```bash
   cd /path/to/project
   npm install
   ```

2. **Set your API key**
   ```bash
   export OPENAI_API_KEY="your-api-key-here"
   ```

3. **Generate the reference image**
   ```bash
   npm run generate:yueyue
   ```

The generated image will be saved to `public/yueyue-reference.png`.

## Project Structure

```
├── scripts/
│   └── generate-yueyue-reference.js    # Main generation script
├── public/
│   └── yueyue-reference.png            # Generated reference image (output)
├── YUEYUE_CHARACTER_REFERENCE.md       # Comprehensive character guide
├── SORA_PROMPT.md                      # SORA API prompt documentation
├── package.json                        # Node.js configuration
└── README.md                           # This file
```

## Character Overview

**Yueyue (月月)** is characterized by:

- **Species**: Taiwan mixed-breed dog
- **Head Design**: Elegant "beauty dog" proportions
- **Distinctive Features**: Upright ears, large soulful eyes with eyelashes
- **Fur**: Shiny black medium-long coat
- **Build**: Long, graceful legs and curled fluffy tail
- **Aesthetic**: Pixar cartoon with Q-style charm
- **Expression**: Soft, gentle, intelligent personality

## Usage Guide

### Generating Reference Images

The main script `generate-yueyue-reference.js` uses OpenAI's DALL-E 3 API to generate high-quality character reference images.

**Run the generator:**
```bash
npm run generate:yueyue
```

**What happens:**
1. Reads the detailed character prompt from the script
2. Sends request to DALL-E 3 API
3. Downloads the generated image
4. Saves to `public/yueyue-reference.png`
5. Displays the DALL-E revised prompt (useful for understanding AI interpretation)

### API Methods

#### DALL-E 3 (Current Implementation)
- **Model**: `dall-e-3`
- **Quality**: HD
- **Size**: 1024x1024
- **Use Case**: High-quality static reference images
- **Advantage**: Excellent detail for character design sheets

#### SORA (Future Implementation)
- **Model**: `sora`
- **Use Case**: Video generation with character in motion
- **Advantage**: Can generate short animation clips for reference
- **Note**: Requires SORA API access and adaptation of frame extraction

## Character Reference Documentation

### Primary Reference Guide
See `YUEYUE_CHARACTER_REFERENCE.md` for comprehensive character specifications including:
- Physical characteristics (head, eyes, ears, fur, body, legs, tail)
- Pose and composition guidelines
- Aesthetic and visual style standards
- Technical specifications
- Visual attributes for consistency
- Usage guidelines for different media

### Visual Attributes Checklist

When generating or validating reference images, ensure:
- ✅ Upright alert ears
- ✅ Large soulful eyes with black eyelashes
- ✅ Shiny black fur with natural texture
- ✅ Long elegant face (beauty dog proportions, NOT oversized)
- ✅ Long graceful legs
- ✅ Curled fluffy tail
- ✅ Standing front-facing pose
- ✅ Full-body visibility
- ✅ Pixar/Q-style aesthetic
- ✅ Soft indoor lighting
- ✅ Clean simple background
- ✅ Gentle, cute expression

## AI Prompt Architecture

### Character Prompt Template

The prompt is structured in sections for clarity and consistency:

```
1. CORE CHARACTER FEATURES
   - Detailed physical descriptions
   - Specific proportions and characteristics

2. AESTHETIC & PRESENTATION
   - Art style specifications
   - Lighting and atmosphere
   - Quality requirements

3. COMPOSITION
   - Layout guidelines
   - Focus and emphasis
   - Overall visual balance
```

### Prompt Customization

To adapt the prompt for different use cases:

1. **For Animation Frames**: Add motion descriptions (e.g., "walking pose", "jumping")
2. **For Marketing**: Emphasize charm and emotional appeal
3. **For Merchandise**: Ensure 360-degree visibility or specific angles
4. **For Video Scenes**: Include scene context and environmental details

See the generation script for the complete prompt.

## API Integration

### OpenAI API Setup

1. Get an API key from [OpenAI Platform](https://platform.openai.com/account/api-keys)
2. Ensure your account has access to DALL-E 3
3. Set the environment variable:
   ```bash
   export OPENAI_API_KEY="sk-..."
   ```

### SORA API Setup (When Available)

1. Request SORA API access from OpenAI
2. Set the same `OPENAI_API_KEY` environment variable
3. Update the generation script to use the SORA model
4. Extract frames from generated videos as needed

## Best Practices

### For Consistent Character Generation

1. **Always use this reference guide**: Refer to `YUEYUE_CHARACTER_REFERENCE.md` before generating variations
2. **Verify core features**: Check the visual attributes checklist after generation
3. **Document variations**: If creating character variations, document how they differ from the base reference
4. **Version control**: Keep reference images organized by version/iteration
5. **Team alignment**: Share this documentation with all team members involved in character work

### For AI Generation Quality

1. **Use HD quality**: For DALL-E 3, always use HD mode for character references
2. **Use vivid style**: Vivid style produces better character detail
3. **Proper sizing**: Generate at appropriate resolution (1024x1024 minimum for references)
4. **Prompt review**: Check the API's revised prompt to understand interpretation
5. **Iterate if needed**: Regenerate if any core features are missing or incorrect

## Troubleshooting

### API Errors

**Error: "Invalid API key"**
- Check that your OPENAI_API_KEY is set correctly
- Verify the key hasn't expired or been revoked
- Ensure your account has sufficient credits

**Error: "Model not available"**
- Confirm you have access to DALL-E 3
- Check that your API key has the necessary permissions
- Contact OpenAI support if access is needed

**Error: "Rate limit exceeded"**
- Wait before attempting another generation
- Check your OpenAI account usage
- Consider implementing retry logic for production use

### Generation Issues

**Missing character features in generated image:**
1. Review the refined prompt output
2. Modify the character prompt to be more specific
3. Regenerate the image
4. Compare against the reference guide

**Poor image quality:**
1. Ensure HD quality is set in API parameters
2. Verify the prompt is clear and detailed
3. Try regenerating with adjusted size
4. Check if API service is experiencing issues

## File Outputs

### Generated Reference Image

**Location**: `public/yueyue-reference.png`

**Properties**:
- Format: PNG (high-quality, lossless)
- Resolution: 1024x1024 (minimum 1920x1080 for production use)
- Size: Approximately 200-500 KB (depending on complexity)
- Color Profile: sRGB

**Usage**:
- Character design reference
- Animation base model
- Marketing and promotional materials
- Team reference documentation
- Merchandise design starting point

## Documentation

### Character References
- `YUEYUE_CHARACTER_REFERENCE.md` - Complete character specification guide

### API Documentation
- OpenAI DALL-E 3: https://platform.openai.com/docs/guides/images/generation
- OpenAI SORA: https://platform.openai.com/docs/guides/video-generation (when available)

## Future Enhancements

### Planned Features
- [ ] SORA integration for video frame generation
- [ ] Batch processing for multiple character poses
- [ ] Alternative expression/emotion variations
- [ ] Character sheet generation (multiple angles)
- [ ] Animation keyframe extraction
- [ ] Prompt versioning and history tracking
- [ ] Quality validation automation
- [ ] Metadata embedding in images

### Extensibility

The script is designed to be extended for:
- Additional character variations
- Different art styles (while maintaining core reference)
- Automated quality checks
- Batch generation workflows
- Integration with other design tools

## Contributing

When working with the character reference:

1. **Update Documentation**: If you enhance the reference guide, update `YUEYUE_CHARACTER_REFERENCE.md`
2. **Test Generations**: Validate that new prompts maintain core character features
3. **Version References**: Keep track of reference image versions
4. **Share Learnings**: Document any prompt improvements or discoveries

## License

This project and all character reference materials are provided as-is.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the character reference guide
3. Verify API credentials and permissions
4. Check OpenAI status page for service issues

## Credits

- **Character Design**: Yueyue (月月)
- **Reference Generation**: OpenAI DALL-E 3 / SORA
- **Documentation**: Project Team

---

**Last Updated**: [Current Date]  
**Status**: Active  
**Version**: 1.0.0
