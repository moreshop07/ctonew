# Yueyue Reference Image Generation Guide

## Overview

This guide provides step-by-step instructions for generating and managing the Yueyue reference image using AI APIs.

## Quick Reference

- **Primary Tool**: `scripts/generate-yueyue-reference.js`
- **Output Location**: `public/yueyue-reference.png`
- **API Used**: OpenAI DALL-E 3 (recommended) or SORA (when available)
- **Prompt Documentation**: See `YUEYUE_CHARACTER_REFERENCE.md` and `SORA_PROMPT.md`

## Prerequisites

### Required
- Node.js 18.0.0 or higher
- OpenAI API key with access to DALL-E 3
- Minimum $1-5 in API credits (typical cost: $0.08 per image)

### Optional
- SORA API access (for video reference generation)
- Git (for version control)

## Generation Process

### Step 1: Obtain API Access

1. **Create OpenAI Account**
   - Visit https://platform.openai.com/signup
   - Complete account setup and verification

2. **Enable Billing**
   - Go to https://platform.openai.com/account/billing/overview
   - Add payment method
   - Set up usage limits for safety

3. **Get API Key**
   - Navigate to https://platform.openai.com/account/api-keys
   - Click "Create new secret key"
   - Copy the key securely
   - Never commit this key to version control!

4. **Check DALL-E 3 Access**
   - Verify your account has DALL-E 3 access
   - Contact OpenAI support if needed
   - Test access in your account dashboard

### Step 2: Set Up Environment

```bash
# Navigate to project directory
cd /path/to/yueyue-reference-generator

# Install dependencies
npm install

# Export API key (on Unix/Linux/macOS)
export OPENAI_API_KEY="sk-your-key-here"

# Or set in .env file (create .env file with):
# OPENAI_API_KEY=sk-your-key-here
```

### Step 3: Generate Reference Image

#### Standard Generation
```bash
npm run generate:yueyue
```

This will:
1. Connect to OpenAI API
2. Send the detailed character prompt
3. Generate a high-quality image
4. Download and save to `public/yueyue-reference.png`
5. Display the API's revised prompt (for reference)

#### Expected Output
```
🎨 Generating Yueyue reference image using DALL-E 3...

📝 Character Prompt:
---
[Detailed prompt content]
---

📤 Sending request to OpenAI DALL-E 3 API...
✅ Image generated successfully!

📋 Revised Prompt (as interpreted by DALL-E 3):
---
[Revised prompt]
---

📥 Downloading image to /path/to/project/public/yueyue-reference.png...
✅ Image saved successfully!
📁 Location: /path/to/project/public/yueyue-reference.png
📊 File size: XX.XX KB

🎉 Reference image generation complete!
```

### Step 4: Validate Generated Image

1. **Visual Inspection**
   - Open `public/yueyue-reference.png`
   - Compare against requirements in `YUEYUE_CHARACTER_REFERENCE.md`
   - Check all core features are present

2. **Feature Checklist**
   - ✅ Upright ears visible
   - ✅ Large soulful eyes with eyelashes
   - ✅ Shiny black fur
   - ✅ Long elegant face
   - ✅ Long graceful legs
   - ✅ Curled fluffy tail
   - ✅ Standing front-facing pose
   - ✅ Full-body visibility
   - ✅ Pixar/Q-style aesthetic
   - ✅ Professional quality

3. **Quality Assessment**
   - Is the image clear and detailed?
   - Are proportions balanced?
   - Is the background clean and non-distracting?
   - Does the expression match Yueyue's character?
   - Is the overall aesthetic consistent with Pixar/Q-style?

### Step 5: Document the Generation

1. **Save Metadata**
   Create `public/yueyue-reference.metadata.json`:
   ```json
   {
     "character": "Yueyue (月月)",
     "generation_date": "2024-01-15",
     "api_model": "dall-e-3",
     "api_parameters": {
       "size": "1024x1024",
       "quality": "hd",
       "style": "vivid"
     },
     "prompt_version": "1.0",
     "approval_status": "approved",
     "notes": "High-quality reference matching all specifications"
   }
   ```

2. **Update Documentation**
   - Record the generation date in this guide
   - Document any prompt adjustments made
   - Note any API service issues encountered
   - Update project README if version number changed

3. **Archive Previous Version (if exists)**
   ```bash
   # If regenerating, save old version
   cp public/yueyue-reference.png public/yueyue-reference.backup.png
   ```

## Troubleshooting

### API Authentication Issues

**Problem**: "Invalid API key" error

**Solutions**:
1. Verify key is copied correctly (no spaces or extra characters)
2. Check key hasn't been revoked
3. Confirm key has DALL-E 3 permissions
4. Test key in OpenAI CLI:
   ```bash
   curl https://api.openai.com/v1/models \
     -H "Authorization: Bearer $OPENAI_API_KEY"
   ```

### API Access Issues

**Problem**: "Model 'dall-e-3' not available"

**Solutions**:
1. Confirm account has DALL-E 3 access
2. Check subscription status
3. Verify billing is set up
4. Contact OpenAI support if access is needed

### Generation Quality Issues

**Problem**: Generated image missing character features

**Solutions**:
1. Review the "Revised Prompt" output from API
2. Check if prompt was significantly altered by DALL-E 3
3. Adjust prompt to be more specific
4. Try regenerating with refined prompt
5. If consistently problematic, report to OpenAI

### Download Issues

**Problem**: "Failed to download image"

**Solutions**:
1. Check internet connection
2. Verify the image URL is valid
3. Check disk space in `public/` directory
4. Check file permissions
5. Try again - might be temporary API issue

### Other Issues

**Problem**: Script hangs or times out

**Solutions**:
1. Check API status: https://status.openai.com/
2. Verify network connectivity
3. Check firewall/proxy settings
4. Try running script again after waiting a few minutes

## Advanced Usage

### Custom Prompts

To use a custom prompt instead of the default:

1. Edit `scripts/generate-yueyue-reference.js`
2. Modify the `CHARACTER_PROMPT` constant
3. Save file
4. Run the generator as normal

### Batch Generation

To generate multiple variations:

```bash
# Create a loop (Unix/Linux/macOS)
for i in {1..3}; do
  echo "Generating variation $i..."
  npm run generate:yueyue
  mv public/yueyue-reference.png "public/yueyue-reference-v$i.png"
  sleep 10  # Rate limiting
done
```

### Video Generation (SORA)

When SORA API becomes available:

```bash
# Update script to use SORA model
# See SORA_PROMPT.md for prompt examples
npm run generate:yueyue:video
```

## Version History

| Version | Date | API | Status | Notes |
|---------|------|-----|--------|-------|
| 1.0 | TBD | DALL-E 3 | Pending | Initial reference image |
| 2.0 | TBD | SORA | Planned | Video reference frames |

## Best Practices

### For Consistent Results

1. **Use same API parameters**: Maintain consistent size, quality, style
2. **Document all changes**: Track prompt modifications
3. **Regular validation**: Periodically compare generated image to specs
4. **Backup versions**: Keep previous versions for comparison
5. **Team review**: Have multiple team members validate generation

### For Cost Management

1. **Plan generations**: Don't regenerate unnecessarily
2. **Set API limits**: Establish budget limits in OpenAI account
3. **Test with text**: Review prompt before generating
4. **Monitor usage**: Check your OpenAI usage dashboard regularly
5. **Optimize prompts**: More specific prompts = better results on first try

### For Quality Assurance

1. **Detailed checklist**: Use feature checklist before approval
2. **Multiple reviewers**: Get team feedback
3. **Documentation**: Record what was approved
4. **Version control**: Track all significant versions
5. **Reference comparison**: Always compare to `YUEYUE_CHARACTER_REFERENCE.md`

## Integration with Design Workflow

### In Design Process

1. **Reference Phase**: Use generated image as design reference
2. **Development Phase**: Keep reference visible during creation
3. **Validation Phase**: Compare in-progress work to reference
4. **Finalization Phase**: Ensure consistency with reference
5. **Handoff**: Include reference with deliverables

### For Animation Teams

1. Get approved reference image
2. Extract key frames for structural reference
3. Use proportions guide from `YUEYUE_CHARACTER_REFERENCE.md`
4. Maintain consistency across animation frames
5. Do quality checks against reference

### For Development Teams

1. Use reference in UI/UX design
2. Include in asset specifications
3. Reference in animation parameters
4. Document color matching requirements
5. Archive with project assets

## Automation

### Scheduled Generation

To periodically update reference images:

```bash
# Using cron (Unix/Linux)
# Add to crontab:
# 0 0 * * 0 cd /path/to/project && npm run generate:yueyue

# Or using Windows Task Scheduler
# Create task that runs: npm run generate:yueyue
```

### CI/CD Integration

To include in build pipeline:

```yaml
# Example GitHub Actions
- name: Generate Yueyue Reference
  if: contains(github.event.head_commit.message, '[generate-reference]')
  env:
    OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
  run: npm run generate:yueyue
```

## Support and Resources

- **OpenAI Documentation**: https://platform.openai.com/docs
- **DALL-E Guide**: https://platform.openai.com/docs/guides/images
- **Character Reference**: See `YUEYUE_CHARACTER_REFERENCE.md`
- **SORA Prompts**: See `SORA_PROMPT.md`

## Next Steps

1. ✅ Complete API setup
2. ✅ Generate initial reference image
3. ✅ Validate against specification
4. ✅ Document generation date and parameters
5. ⏭️ Archive reference for team access
6. ⏭️ Use in design and animation workflows
7. ⏭️ Monitor for quality consistency
8. ⏭️ Plan future improvements (SORA video, variations, etc.)

---

**Last Updated**: [Current Date]  
**Guide Version**: 1.0  
**Status**: Active
