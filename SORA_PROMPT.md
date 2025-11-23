# SORA API Prompt Documentation for Yueyue Reference

This document details the SORA API prompts optimized for generating Yueyue video reference frames and short animations.

## SORA Overview

SORA is OpenAI's video generation AI model capable of creating high-quality video content based on detailed text descriptions. Unlike DALL-E 3 which generates static images, SORA can generate:

- **Video Frames**: Individual frames showing character in specific poses
- **Character Motion**: Walking, running, turning, tail wagging
- **Scene Integration**: Character in various environments
- **Expression Changes**: Different emotional states

## Primary SORA Prompt - Character Reference Video

### Complete Prompt

```
Generate a professional character reference video of Yueyue (月月), a Taiwan 
mixed-breed dog, in a clean studio setting:

VISUAL SPECIFICATIONS:
- Character: Elegant Taiwan mixed-breed dog with "beauty dog" head proportions
- Head: Long, refined facial structure with graceful lines (NOT oversized)
- Ears: Upright, alert, naturally positioned
- Eyes: Large, soulful, watery with prominent black eyelashes
- Fur: Shiny black medium-long coat with natural texture
- Body: Realistic proportions, elegant frame
- Legs: Long, graceful, well-proportioned
- Tail: Curled, fluffy with natural volume
- Expression: Soft, cute Q-style with visible personality

MOVEMENT & ANIMATION:
- Start: Standing still in front-facing pose
- Primary Motion: Gentle 360-degree rotation (slow)
- Movements: Slight head turn, tail wag, natural positioning
- Pace: Slow, smooth movements highlighting character features
- Duration: 5-10 seconds maximum

ENVIRONMENT & PRODUCTION:
- Setting: Clean, professional studio background
- Lighting: Soft, even illumination from multiple angles
- Background: Neutral, simple (light gray/white), non-distracting
- Quality: Professional character animation reference
- Style: Pixar cartoon with Q-style charm

COMPOSITION:
- Camera: Slightly angled for flattering perspective
- Focus: Centered on character with full-body visibility
- Scale: Character fills appropriate portion of frame
- Clarity: High detail, sharp rendering
- Professional reference video suitable for animation and design

This video serves as the definitive visual reference for Yueyue's appearance
and basic animation for all future scene generations and project work.
```

## Pose-Specific Prompts

### Standing Reference (Static)
```
Generate a static 5-second video showing Yueyue (月月) in a professional 
standing pose:

- Position: Front-facing, centered
- Pose: Upright standing, dignified posture
- Movement: Minimal - only subtle tail wag or ear adjustment
- Lighting: Soft indoor lighting with subtle shadows
- Background: Clean neutral studio
- Purpose: Static character reference frame

Maintain all core character features: upright ears, large soulful eyes with 
eyelashes, shiny black fur, long elegant face, long graceful legs, curled 
fluffy tail. Pixar/Q-style aesthetic.
```

### 360-Degree Turn
```
Generate a video showing Yueyue (月月) performing a slow 360-degree rotation:

- Starting Position: Front-facing stance
- Rotation: Slow, smooth full rotation (5 seconds)
- Speed: Approximately 72 degrees per second
- Movement: Graceful turning with natural body sway
- Tail: Maintains curl and volume throughout
- Lighting: Consistent soft indoor lighting
- Background: Neutral studio setting

Character should remain dignified and elegant throughout. Show all angles 
while maintaining proportions and core features.
```

### Walking Motion
```
Generate a video showing Yueyue (月月) walking in a figure-8 pattern:

- Movement: Graceful walking stride
- Path: Figure-8 pattern visible from above/side
- Pace: Slow, steady walk (realistic dog gait)
- Duration: 10 seconds
- Head: Natural movement with slight bob
- Tail: Wagging naturally while walking
- Lighting: Soft studio lighting
- Background: Clean floor visible

Emphasize elegant leg proportions and graceful movement. Maintain all 
character features while showing natural motion.
```

### Expression Variations

#### Neutral/Calm Expression
```
Video showing Yueyue with calm, neutral expression:

- Eyes: Softly focused, calm gaze
- Mouth: Gently closed or slight smile
- Ears: Relaxed but alert
- Overall: Peaceful, serene demeanor
- Movement: Minimal, gentle repositioning
- Mood: Quiet confidence, gentle nature
```

#### Curious/Attentive Expression
```
Video showing Yueyue with curious, attentive expression:

- Eyes: Wide, focused, interested
- Ears: Perked up, attentive position
- Head: Slight tilt suggesting curiosity
- Posture: Alert, engaged stance
- Tail: Raised, may wag gently
- Movement: Responsive to suggestion of external stimulus
```

#### Happy/Playful Expression
```
Video showing Yueyue with happy, playful expression:

- Eyes: Bright, joyful, sparkly
- Mouth: Open-mouth smile or panting
- Ears: Perked and active
- Tail: Wagging enthusiastically
- Posture: Bouncy, engaging stance
- Movement: Playful movement, jumping, bouncing
- Overall: Joyful, energetic personality
```

## Environment-Based Prompts

### Indoor Room Setting
```
Generate Yueyue in a cozy home interior:

- Setting: Living room with soft warm lighting
- Props: Optional pillows, soft furnishings in background
- Lighting: Warm indoor lights creating cozy ambiance
- Background: Blurred interior elements
- Character Interaction: Natural positioning in home environment
- Mood: Comfortable, homely, intimate

Maintain professional character appearance while showing natural home setting.
```

### Outdoor/Park Setting
```
Generate Yueyue in an outdoor park environment:

- Setting: Green grass, natural scenery
- Lighting: Natural daylight, soft shadows
- Background: Trees and plants (out of focus)
- Pose: Standing or walking naturally
- Atmosphere: Fresh, open, natural
- Mood: Peaceful outdoor moment

Ensure character features remain clearly visible despite outdoor setting.
```

### Professional Studio Setting
```
Generate Yueyue in professional photography studio:

- Setting: Clean white or light gray backdrop
- Props: Professional studio equipment subtly visible
- Lighting: Three-point professional studio lighting
- Focus: Sharp focus on character, minimal background distraction
- Style: Professional headshot / character reference style
- Quality: Gallery-ready image quality

Maximum clarity and professional presentation.
```

## Technical Specifications for SORA

### Video Format Requirements

| Specification | Value |
|---|---|
| Duration | 5-15 seconds recommended |
| Frame Rate | 24-30 fps |
| Resolution | Minimum 1920x1080, preferably 2560x1440+ |
| Format | MP4 or WebM |
| Aspect Ratio | 16:9 or 1:1 (square for social media) |
| Color Depth | 10-bit for quality animation |
| Codec | H.264 or VP9 |

### API Parameters

```json
{
  "model": "sora",
  "prompt": "YOUR_DETAILED_PROMPT_HERE",
  "duration": "8-10",
  "quality": "high",
  "resolution": "1920x1080",
  "aspect_ratio": "16:9"
}
```

## Prompt Engineering Best Practices for SORA

### What Works Well

1. **Specific Visual Details**
   - Describe exact characteristics (colors, textures, proportions)
   - Reference art styles explicitly ("Pixar aesthetic", "Q-style")
   - Specify lighting conditions clearly

2. **Clear Movement Description**
   - Use verbs that describe motion clearly (rotate, walk, turn, wag)
   - Specify timing and pace
   - Describe camera perspective

3. **Context and Atmosphere**
   - Describe the environment and its lighting
   - Specify the mood or emotional tone
   - Reference composition and framing

4. **Consistency References**
   - Include "maintain character features" statements
   - Reference the character by established name
   - Remind about core aesthetic elements

### What to Avoid

1. **Excessive Detail**
   - Don't over-describe every pixel
   - Avoid conflicting instructions
   - Keep descriptions cohesive

2. **Unrealistic Requests**
   - Don't ask for physically impossible motions
   - Avoid requests requiring perfect realism (uncanny valley)
   - Be realistic about character capabilities

3. **Vague References**
   - Avoid undefined art style comparisons
   - Don't assume obscure references
   - Use clear, understandable terminology

## Integration with Character Design

### From Static to Motion

The static reference image serves as the base for all video generation:

1. **Extract Key Features**: All core characteristics from the image
2. **Add Movement**: Layer motion and animation on the established look
3. **Maintain Consistency**: Ensure video reference matches static image
4. **Cross-Reference**: Check that all features are visible in motion

### Validation Checklist

When receiving SORA-generated video, validate:

- ✅ All upright ears visible throughout
- ✅ Large soulful eyes with eyelashes visible in close-ups
- ✅ Shiny black fur maintained throughout
- ✅ Long elegant face maintains "beauty dog" proportions
- ✅ Long graceful legs visible and proportional
- ✅ Curled fluffy tail visible and natural
- ✅ Pixar/Q-style aesthetic consistent
- ✅ Smooth, professional animation quality
- ✅ Appropriate lighting and background
- ✅ Natural, graceful movement
- ✅ Correct timing and pace
- ✅ Full-body visibility in key frames

## Adaptation Guidelines

### For Different Characters

This prompt structure can be adapted for:

1. **Different Species**
   - Replace "Taiwan mixed-breed dog" with specific animal
   - Adjust body structure descriptions
   - Maintain proportional elegance principle

2. **Different Styles**
   - Replace "Pixar cartoon with Q-style" with target style
   - Adjust lighting descriptions
   - Modify overall aesthetic references

3. **Different Contexts**
   - Add environmental details
   - Include interaction descriptions
   - Specify scene complexity

### Iterative Refinement

If initial SORA generation doesn't meet expectations:

1. **Identify missing elements**
2. **Add more specific descriptions**
3. **Reference closest successful examples**
4. **Simplify conflicting instructions**
5. **Regenerate with refined prompt**

## Storage and Archiving

### Video File Management

Generated SORA videos should be stored with:

```
├── sora-reference-videos/
│   ├── standing-pose/
│   │   ├── yueyue-standing-v1.mp4
│   │   └── yueyue-standing-v2.mp4
│   ├── 360-rotation/
│   │   └── yueyue-360-v1.mp4
│   ├── walking/
│   │   └── yueyue-walking-v1.mp4
│   └── expressions/
│       ├── happy.mp4
│       ├── curious.mp4
│       └── calm.mp4
```

### Metadata

Store with each video:
- Prompt used
- Generation date
- API parameters
- Approval status
- Notes and observations

## Future Enhancements

### Planned SORA Usage

- Character sheet generation (multiple poses)
- Interactive character preview videos
- Animation sequence libraries
- Character turnarounds for 3D model reference
- Emotional expression library
- Scene integration previews

### Integration Possibilities

- Real-time character preview in design tools
- Automated quality validation
- Frame extraction for static references
- Animation interpolation for video sequences
- Multi-character interaction videos

## References

- **OpenAI SORA Documentation**: https://platform.openai.com/docs/guides/video-generation
- **Prompt Engineering Guide**: https://platform.openai.com/docs/guides/prompt-engineering
- **Character Reference Guide**: See `YUEYUE_CHARACTER_REFERENCE.md`

---

**Document Version**: 1.0  
**Last Updated**: [Current Date]  
**Status**: Active reference for SORA integration
