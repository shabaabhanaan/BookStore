# 📹 Video Background Setup

## Adding Your Own Calm Bookstore Video

The hero section now supports a beautiful video background to create an immersive experience. Here's how to customize it:

### 🎬 Recommended Video Specifications

**Format & Quality:**
- Format: MP4 (H.264) or WebM
- Resolution: 1920x1080 (Full HD) or higher
- Frame Rate: 30fps or 60fps
- Duration: 10-60 seconds (will loop automatically)

**Visual Style:**
- **Calm and peaceful** bookstore scenes
- **Subtle movements** (gentle camera pans, soft lighting)
- **Warm lighting** preferred
- **No distracting elements** or quick cuts

### 📂 Video File Setup

1. **Local Video Files:**
   ```
   frontend/public/videos/
   ├── bookstore-calm.mp4     # Your main video
   ├── bookstore-calm.webm    # WebM version (optional)
   └── bookstore-poster.jpg   # Poster image fallback
   ```

2. **Update the video source in Home.js:**
   ```jsx
   <VideoBackground 
     src="/videos/bookstore-calm.mp4"
     poster="/images/bookstore-poster.svg"
     className="hero-video-bg"
   />
   ```

### 🌐 Free Stock Video Sources

**Recommended websites for calm bookstore videos:**

1. **Pexels Videos** (Free)
   - Search: "woman reading", "girl in library", "bookstore browsing"
   - Current example: `https://videos.pexels.com/video-files/4778336/4778336-uhd_2560_1440_25fps.mp4`
   - Alternative: `https://videos.pexels.com/video-files/7520155/7520155-hd_1920_1080_25fps.mp4` (woman in library)
   - Another option: `https://videos.pexels.com/video-files/6195199/6195199-hd_1920_1080_30fps.mp4` (person browsing books)

2. **Pixabay Videos** (Free)
   - Search: "woman reading book", "girl library", "bookstore customer"
   - Look for: People browsing, reading in cozy settings

3. **Unsplash Videos** (Free)
   - Search: "library ambience", "book collection"

4. **Videvo** (Free with attribution)
   - Search: "bookstore interior", "library atmosphere"

### 🎨 Video Characteristics to Look For

**✅ Perfect for hero background:**
- Slow camera movements
- Warm, cozy lighting
- People browsing books quietly
- Bookshelf pan shots
- Reading nooks and comfortable spaces
- Coffee shop + bookstore combinations

**❌ Avoid these types:**
- Fast-paced or jerky movements
- Bright, harsh lighting
- Busy scenes with many people
- Quick cuts or transitions
- Loud or distracting audio (muted anyway)

### ⚙️ Technical Implementation

The video background includes:

- **Automatic fallback** to poster image if video fails
- **Smooth loading transitions**
- **Mobile optimization** with reduced effects
- **Performance optimization** with GPU acceleration
- **Accessibility support** for reduced motion preferences
- **Responsive overlay** that maintains text readability

### 🎛️ Customization Options

**In VideoBackground component:**
```jsx
<VideoBackground 
  src="/videos/your-video.mp4"        // Video source
  poster="/images/poster.jpg"         // Fallback image
  muted={true}                        // Always keep muted
  autoPlay={true}                     // Auto-play on load
  loop={true}                         // Loop continuously
  className="custom-video-class"      // Additional CSS
/>
```

**CSS Customization:**
```css
/* Adjust video opacity/brightness */
.hero-video {
  filter: brightness(0.7) contrast(1.1) saturate(0.9);
}

/* Modify overlay colors */
.video-overlay {
  background: linear-gradient(
    135deg, 
    rgba(102, 126, 234, 0.8) 0%, 
    rgba(118, 75, 162, 0.6) 50%,
    rgba(102, 126, 234, 0.8) 100%
  );
}
```

### 📱 Performance Tips

1. **Compress your video** to reduce file size
2. **Use poster images** for instant loading
3. **Consider WebM format** for better compression
4. **Keep video files under 10MB** for web performance
5. **Test on mobile devices** to ensure smooth playback

### 🎭 Current Setup

The current implementation uses a free Pexels video showing a calm bookstore scene. You can replace it with your own video by following the steps above.

**Features included:**
- Smooth fade-in loading
- Gentle breathing animation on the overlay
- Enhanced text shadows for readability
- Performance optimizations
- Accessibility considerations

Enjoy your immersive 3D bookstore experience! 📚✨