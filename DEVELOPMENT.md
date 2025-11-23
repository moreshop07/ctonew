# Development Guide - Yueyue Reference Image Project

## Project Purpose

This project manages the generation and documentation of high-quality reference images for **Yueyue (月月)**, a Taiwan mixed-breed dog character. The reference image serves as the visual standard for all future character appearances in animations, scene generation, and media production.

## Project Structure

```
yueyue-reference-image-generator/
├── README.md                              # Project overview and quick start
├── DEVELOPMENT.md                         # This file - development guide
├── YUEYUE_CHARACTER_REFERENCE.md         # Complete character specification
├── SORA_PROMPT.md                        # SORA/video generation prompts
├── REFERENCE_IMAGE_GENERATION_GUIDE.md   # Step-by-step generation guide
├── package.json                          # Node.js configuration
├── .gitignore                            # Git ignore rules
├── scripts/
│   ├── generate-yueyue-reference.js      # Main reference image generator
│   └── create-placeholder.js             # Placeholder image creator
└── public/
    └── yueyue-reference.png              # Generated reference image
```

## Key Documentation Files

### 1. README.md
**Purpose**: Quick start guide and project overview

**Contains**:
- Project overview
- Quick start instructions
- File structure
- Character overview
- Usage guide
- Troubleshooting
- Best practices

**Start here for**: First-time setup and quick reference

### 2. YUEYUE_CHARACTER_REFERENCE.md
**Purpose**: Comprehensive character specification and visual guide

**Contains**:
- Physical characteristics (head, eyes, ears, fur, body, legs, tail)
- Pose and composition guidelines
- Aesthetic specifications
- Technical specifications
- Visual attributes checklist
- Usage guidelines
- Design philosophy

**Use for**: Design decisions, validation, consistency checks

### 3. SORA_PROMPT.md
**Purpose**: AI prompt documentation for video generation

**Contains**:
- SORA overview
- Complete SORA prompts
- Pose-specific prompts
- Environment-based prompts
- Technical specifications
- Prompt engineering best practices
- Integration guidelines
- Validation checklists

**Use for**: SORA video generation, prompt refinement

### 4. REFERENCE_IMAGE_GENERATION_GUIDE.md
**Purpose**: Step-by-step process guide for image generation

**Contains**:
- Prerequisites
- Step-by-step generation process
- Validation procedures
- Troubleshooting solutions
- Advanced usage techniques
- Version history tracking
- Automation setups
- CI/CD integration examples

**Use for**: Generating new reference images, troubleshooting

### 5. DEVELOPMENT.md
**Purpose**: Development and project management guide

**Contains**:
- Project structure
- Documentation overview
- Development workflow
- Code standards
- Git workflow
- Contributing guidelines

**You are reading this file**

## Quick Navigation

| Need | Go To |
|------|-------|
| Quick start | README.md |
| Generate image | REFERENCE_IMAGE_GENERATION_GUIDE.md |
| Character specs | YUEYUE_CHARACTER_REFERENCE.md |
| Video prompts | SORA_PROMPT.md |
| Development | DEVELOPMENT.md |
| Project details | This file |

## Getting Started

### First Time Setup

1. **Clone/initialize project**
   ```bash
   cd /path/to/project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create placeholder image**
   ```bash
   npm run create-placeholder
   ```

4. **Review documentation**
   - Start with `README.md`
   - Read `YUEYUE_CHARACTER_REFERENCE.md`
   - Check `REFERENCE_IMAGE_GENERATION_GUIDE.md`

### Generating Reference Image

1. **Get OpenAI API key**
   - Visit https://platform.openai.com/account/api-keys
   - Create new secret key

2. **Set environment variable**
   ```bash
   export OPENAI_API_KEY="sk-..."
   ```

3. **Generate image**
   ```bash
   npm run generate:yueyue
   ```

4. **Validate image**
   - Check image against `YUEYUE_CHARACTER_REFERENCE.md`
   - Verify all core features present
   - Ensure professional quality

5. **Document generation**
   - Record metadata in `public/yueyue-reference.metadata.json`
   - Update version history
   - Archive previous version

## Development Workflow

### Adding New Features

1. **Identify need**
   - New prompt variations?
   - Additional art styles?
   - Different character poses?

2. **Plan implementation**
   - Determine required changes
   - Consider impact on documentation
   - Check for dependencies

3. **Implement changes**
   - Update code files
   - Add documentation
   - Test thoroughly

4. **Document changes**
   - Update relevant guides
   - Record version changes
   - Add to changelog

5. **Commit changes**
   ```bash
   git add -A
   git commit -m "feat: description of change"
   git push origin feat-sora-yueyue-reference-image
   ```

### Code Standards

#### JavaScript/Node.js

- Use ES6+ features
- Use async/await for async operations
- Include detailed comments for complex logic
- Export clear, descriptive functions
- Handle errors gracefully

#### Documentation

- Use clear, descriptive headings
- Include examples and code blocks
- Provide step-by-step instructions
- Use consistent formatting
- Keep information organized

## Workflow Examples

### Example 1: Generating New Reference

```bash
# 1. Ensure you have API key
export OPENAI_API_KEY="sk-..."

# 2. Generate new reference
npm run generate:yueyue

# 3. Validate the image
# Check against YUEYUE_CHARACTER_REFERENCE.md

# 4. Save metadata
cat > public/yueyue-reference.metadata.json << 'EOF'
{
  "character": "Yueyue (月月)",
  "generation_date": "2024-01-15",
  "api_model": "dall-e-3",
  "approval_status": "approved"
}
EOF

# 5. Commit changes
git add public/yueyue-reference.png public/yueyue-reference.metadata.json
git commit -m "feat: generate yueyue reference image v1.0"
git push
```

### Example 2: Creating Prompt Variation

```bash
# 1. Edit the prompt in generate-yueyue-reference.js
# 2. Test the change
npm run generate:yueyue

# 3. Compare with original reference
# 4. Document the variation
# 5. Commit if approved
```

### Example 3: Setting Up SORA Integration

```bash
# 1. Review SORA_PROMPT.md
# 2. Create new script: generate-yueyue-video.js
# 3. Implement SORA API integration
# 4. Add npm script to package.json
# 5. Test and validate
# 6. Document usage
# 7. Commit changes
```

## Git Workflow

### Branch Strategy

- **Main branch**: `main` (stable, production-ready)
- **Feature branch**: `feat-sora-yueyue-reference-image` (active development)

### Commit Messages

Format: `<type>: <description>`

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `refactor`: Code reorganization
- `test`: Test additions/changes
- `chore`: Maintenance tasks

Examples:
```
feat: add SORA video generation support
docs: update character reference guide
fix: correct API error handling
refactor: simplify image download logic
```

### Pull Request Process

1. Create feature branch from `main`
2. Make changes and commit
3. Push to remote
4. Create pull request
5. Request review
6. Address feedback
7. Merge when approved

## API Integration

### OpenAI DALL-E 3

- **Endpoint**: `https://api.openai.com/v1/images/generations`
- **Model**: `dall-e-3`
- **Authentication**: Bearer token (API key)
- **Cost**: ~$0.08 per image
- **Status**: ✅ Implemented

### OpenAI SORA

- **Endpoint**: `https://api.openai.com/v1/videos/generations` (planned)
- **Model**: `sora`
- **Authentication**: Bearer token (API key)
- **Cost**: Variable (to be determined)
- **Status**: ⏳ Planned for future release

## Environment Variables

| Variable | Purpose | Required | Default |
|----------|---------|----------|---------|
| OPENAI_API_KEY | OpenAI API authentication | Yes | None |

### Setting Environment Variables

**macOS/Linux**:
```bash
export OPENAI_API_KEY="sk-..."
```

**Windows (Command Prompt)**:
```cmd
set OPENAI_API_KEY=sk-...
```

**Windows (PowerShell)**:
```powershell
$env:OPENAI_API_KEY = "sk-..."
```

**.env file** (not recommended for secrets):
```
OPENAI_API_KEY=sk-...
```

## Project Versioning

### Version Format: MAJOR.MINOR.PATCH

- **MAJOR**: Significant changes to reference or methodology
- **MINOR**: New features or improvements
- **PATCH**: Bug fixes and small updates

### Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | Initial | Initial project setup with DALL-E 3 integration |
| 2.0.0 | Planned | SORA video generation support |

## Deployment & Distribution

### Sharing Reference with Team

1. **Via Git Repository**
   ```bash
   git clone https://github.com/user/yueyue-reference.git
   cd yueyue-reference
   ```

2. **Via Download**
   - Get `public/yueyue-reference.png`
   - Include supporting documentation

3. **Via Asset Management System**
   - Upload to design system
   - Document specifications
   - Version control assets

## Troubleshooting Guide

### Common Issues

**API key not working**
- Verify key is correct
- Check billing is active
- Confirm DALL-E 3 access
- See REFERENCE_IMAGE_GENERATION_GUIDE.md

**Image quality issues**
- Review prompt in code
- Check API parameters
- Validate revised prompt output
- Regenerate if necessary

**Generation timeout**
- Check network connection
- Check OpenAI status page
- Try again after waiting
- Increase timeout if needed

### Getting Help

1. Check relevant documentation file
2. Review troubleshooting section
3. Check OpenAI documentation
4. Contact OpenAI support if needed

## Future Enhancements

### Planned Features

- [ ] SORA video integration
- [ ] Batch processing
- [ ] Character sheet generation
- [ ] Alternative art styles
- [ ] Automated quality validation
- [ ] CI/CD integration
- [ ] Asset management integration

### Nice-to-Have Features

- [ ] Web UI for generation
- [ ] Prompt builder tool
- [ ] Variation generation
- [ ] Version comparison tool
- [ ] Analytics dashboard

## Contributing

### How to Contribute

1. **Report issues**: Document problems encountered
2. **Suggest improvements**: Provide feedback on process
3. **Enhance documentation**: Improve guides and specs
4. **Optimize code**: Improve efficiency and reliability
5. **Test thoroughly**: Validate changes work correctly

### Contribution Process

1. Fork repository (if applicable)
2. Create feature branch
3. Make improvements
4. Document changes
5. Test thoroughly
6. Submit pull request
7. Respond to feedback
8. Merge when approved

## Resources

### Official Documentation
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [DALL-E Guide](https://platform.openai.com/docs/guides/images)
- [SORA Guide](https://platform.openai.com/docs/guides/video-generation)

### Project Documentation
- README.md
- YUEYUE_CHARACTER_REFERENCE.md
- SORA_PROMPT.md
- REFERENCE_IMAGE_GENERATION_GUIDE.md

### External Resources
- [OpenAI Status Page](https://status.openai.com/)
- [OpenAI Support](https://help.openai.com/)

## Contact & Support

For questions or issues:
1. Check project documentation
2. Review troubleshooting guides
3. Check OpenAI documentation
4. Contact project maintainers

## License

This project is provided as-is for character development and design purposes.

---

**Document Version**: 1.0  
**Last Updated**: [Current Date]  
**Maintained By**: Project Team  
**Status**: Active Development
