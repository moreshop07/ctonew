#!/usr/bin/env node

/**
 * Generate Yueyue Reference Image
 * 
 * This script generates a high-quality reference image of the character Yueyue (月月)
 * using OpenAI's DALL-E 3 API based on detailed character specifications.
 * 
 * The script can be extended to use SORA API once video frames are available.
 * For now, it uses DALL-E 3 for static image generation which provides
 * excellent quality for character reference sheets.
 * 
 * Usage:
 *   node scripts/generate-yueyue-reference.js
 * 
 * Required Environment Variables:
 *   - OPENAI_API_KEY: Your OpenAI API key with DALL-E 3 access
 */

import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.dirname(__dirname);

/**
 * The detailed prompt for generating the Yueyue reference image.
 * This prompt is optimized for DALL-E 3 but can be adapted for SORA video generation.
 * 
 * Key specifications documented here:
 * - Character: Yueyue (月月) - Taiwan mixed-breed dog
 * - Style: Pixar aesthetic with Q-style charm
 * - Quality: Professional character design sheet
 * - Purpose: Standard reference for all future scene generation
 */
const CHARACTER_PROMPT = `Create a professional character reference sheet illustration of Yueyue (月月), a Taiwan mixed-breed dog character:

CORE CHARACTER FEATURES:
- Species: Taiwan mixed-breed dog with heritage characteristics
- Head: Elegant "beauty dog" proportions, graceful lines, NOT oversized
- Ears: Upright and alert, naturally positioned
- Face: Long, elegant facial structure with refined features
- Eyes: Large, soulful, watery appearance with prominent black eyelashes
- Fur: Shiny black medium-long fur with natural texture
- Body: Realistic proportions, elegant frame
- Legs: Long and graceful, well-proportioned for the body
- Tail: Curled and fluffy with natural volume
- Pose: Standing, front-facing, complete full-body visibility

AESTHETIC & PRESENTATION:
- Style: Pixar cartoon aesthetic with Q-style charm
- Quality: Professional, high-detail rendering
- Lighting: Soft indoor lighting with subtle shadows
- Background: Clean, simple, neutral (doesn't distract from character)
- Expression: Soft, cute Q-style with visible personality
- Overall Elegance: Natural, graceful, professional character sheet
- Resolution: High quality, suitable for 1920x1080 web and video use

COMPOSITION:
- Centered subject with balanced proportions
- Professional character design sheet style
- Clear visibility of all distinguishing features
- Warm, inviting, memorable character appearance

This reference image establishes the definitive visual standard for Yueyue
in all future scene generations and animations.`;

async function generateImageWithDALLE() {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ ERROR: OPENAI_API_KEY environment variable is not set.');
    console.error('Please set your OpenAI API key before running this script.');
    console.error('Get your key from: https://platform.openai.com/account/api-keys');
    process.exit(1);
  }

  console.log('🎨 Generating Yueyue reference image using DALL-E 3...\n');
  console.log('📝 Character Prompt:');
  console.log('---');
  console.log(CHARACTER_PROMPT);
  console.log('---\n');

  try {
    const requestBody = JSON.stringify({
      model: 'dall-e-3',
      prompt: CHARACTER_PROMPT,
      n: 1,
      size: '1024x1024',
      quality: 'hd',
      style: 'vivid'
    });

    const options = {
      hostname: 'api.openai.com',
      path: '/v1/images/generations',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(requestBody)
      }
    };

    console.log('📤 Sending request to OpenAI DALL-E 3 API...');
    
    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          
          if (res.statusCode === 200 || res.statusCode === 201) {
            handleSuccessResponse(response);
          } else {
            handleErrorResponse(response, res.statusCode);
          }
        } catch (e) {
          console.error('❌ Failed to parse API response:', e.message);
          console.error('Response:', data);
          process.exit(1);
        }
      });
    });

    req.on('error', (e) => {
      console.error('❌ API request failed:', e.message);
      process.exit(1);
    });

    req.write(requestBody);
    req.end();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

function handleSuccessResponse(response) {
  if (response.data && response.data.length > 0) {
    const imageUrl = response.data[0].url;
    const revisedPrompt = response.data[0].revised_prompt;
    
    console.log('✅ Image generated successfully!');
    console.log('\n📋 Revised Prompt (as interpreted by DALL-E 3):');
    console.log('---');
    console.log(revisedPrompt);
    console.log('---\n');
    console.log('🔗 Image URL:', imageUrl);
    
    downloadImage(imageUrl);
  } else {
    console.error('❌ No image data in response');
    process.exit(1);
  }
}

function handleErrorResponse(response, statusCode) {
  console.error(`❌ API Error (${statusCode}):`);
  if (response.error) {
    console.error(`  Type: ${response.error.type}`);
    console.error(`  Message: ${response.error.message}`);
  } else {
    console.error(response.message || 'Unknown error');
  }
  process.exit(1);
}

async function downloadImage(imageUrl) {
  const publicDir = path.join(PROJECT_ROOT, 'public');
  const outputPath = path.join(publicDir, 'yueyue-reference.png');

  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  console.log(`📥 Downloading image to ${outputPath}...`);

  return new Promise((resolve, reject) => {
    https.get(imageUrl, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download image: ${response.statusCode}`));
        return;
      }

      const fileStream = fs.createWriteStream(outputPath);
      response.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close();
        console.log('✅ Image saved successfully!');
        console.log(`📁 Location: ${outputPath}`);
        console.log(`📊 File size: ${getFileSizeInKB(outputPath)} KB`);
        console.log('\n🎉 Reference image generation complete!');
        resolve();
      });

      fileStream.on('error', (err) => {
        fs.unlink(outputPath, () => {}); // Delete the file if error
        reject(err);
      });
    }).on('error', reject);
  });
}

function getFileSizeInKB(filePath) {
  const stats = fs.statSync(filePath);
  return (stats.size / 1024).toFixed(2);
}

// Main execution
generateImageWithDALLE().catch((error) => {
  console.error('❌ Fatal error:', error.message);
  process.exit(1);
});
