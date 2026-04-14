# Quick Start - AI Image Generation

## 🚀 Get Started in 3 Steps

### 1. Open the Image Generator Tool

Open `image-generator-tool.html` in your browser:
- Local: `file:///path/to/public/assets/ui/image-generator-tool.html`
- Or serve via Vite: `http://localhost:3000/assets/ui/image-generator-tool.html`

### 2. Generate Images

For each image type:
1. Click "Copy Prompt" to copy the AI prompt
2. Paste into your AI image generator (DALL-E, Midjourney, etc.)
3. Generate the image
4. Download and save with the correct filename

### 3. Preview and Place Images

1. Use the preview area in the tool to upload and preview your generated images
2. Once satisfied, place images in `public/assets/ui/` directory
3. Components will automatically detect and use the images!

## 📋 Image Checklist

The tool includes an interactive checklist. Check off items as you complete them:
- ✅ Hardware panels (standard, large, small + @2x versions)
- ✅ CRT monitors (standard, small + @2x versions)
- ✅ Gauges (Runtime, Identity, Gateway, Guardrails + @2x versions)

## 💡 Pro Tips

1. **Generate at 4K**: Create high-resolution images first, then resize
2. **Create @2x versions**: Scale base images to 2x dimensions for retina displays
3. **Optimize**: Use TinyPNG or ImageOptim to compress PNG files
4. **Test**: Preview images in the tool before placing in project
5. **Consistency**: Use similar prompts for related images to maintain aesthetic

## 🎨 Recommended AI Tools

- **DALL-E 3** (ChatGPT Plus): Best for detailed, consistent results
- **Midjourney**: Excellent artistic quality
- **Stable Diffusion**: Good control, open source
- **Adobe Firefly**: Professional quality, commercial use friendly

## 📁 File Naming

Use exact filenames as shown in the tool:
- `hardware-panel-standard.png`
- `hardware-panel-standard@2x.png`
- `crt-monitor-standard.png`
- `gauge-circular-runtime.png`
- etc.

## ✅ Testing

After placing images:
1. Start your dev server: `npm run dev`
2. Navigate to WorkshopScene
3. Components should automatically load images
4. Verify images look good at projector resolution

## 🆘 Troubleshooting

**Images not showing?**
- Check file names match exactly
- Verify images are in `public/assets/ui/` directory
- Check browser console for errors
- Components work without images (CSS fallback)

**Images look blurry?**
- Ensure @2x versions are created
- Check image resolution matches specifications
- Verify images aren't being scaled down

**Need help?**
- See `IMAGE_REQUIREMENTS.md` for detailed specifications
- Check `image-config.js` for path configuration
- Review component code for image loading logic
