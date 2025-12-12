import React, { useState, useRef, useEffect } from 'react';

const VideoBackground = ({ src, fallbackSrc, poster, className = '' }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);
  const videoRef = useRef(null);
  
  console.log('🎥 VideoBackground rendering with:');
  console.log('  Primary src:', src);
  console.log('  Fallback src:', fallbackSrc);
  console.log('  Poster:', poster);
  console.log('  Current src:', currentSrc);
  
  const handleCanPlay = () => {
    console.log('\u2705 Video can play - video loaded successfully');
    console.log('\u2705 Video dimensions:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight);
    console.log('\u2705 Video duration:', videoRef.current?.duration, 'seconds');
    console.log('\u2705 Video readyState:', videoRef.current?.readyState);
    console.log('\u2705 Video currentTime:', videoRef.current?.currentTime);
    console.log('\u2705 Video paused:', videoRef.current?.paused);
    console.log('\u2705 Video muted:', videoRef.current?.muted);
    console.log('\u2705 Video volume:', videoRef.current?.volume);
    
    // Log video element style
    if (videoRef.current) {
      const rect = videoRef.current.getBoundingClientRect();
      console.log('\u2705 Video element position:', {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        zIndex: window.getComputedStyle(videoRef.current).zIndex,
        opacity: window.getComputedStyle(videoRef.current).opacity,
        display: window.getComputedStyle(videoRef.current).display
      });
    }
    
    setIsLoaded(true);
    setHasError(false);
    
    // Ensure video is playing and controls are hidden
    if (videoRef.current) {
      videoRef.current.controls = false;
      videoRef.current.removeAttribute('controls');
      videoRef.current.play().then(() => {
        console.log('\u2705 Video started playing successfully!');
      }).catch(e => {
        console.error('\u274c Auto-play prevented:', e);
        // Try to play without sound as a fallback
        videoRef.current.muted = true;
        videoRef.current.play().catch(e2 => console.error('\u274c Muted play also failed:', e2));
      });
    }
  };
  
  const handleLoadStart = () => {
    console.log('Video loading started');
    setIsLoaded(false);
  };
  
  const handlePlay = () => {
    console.log('✅ Video is playing successfully as background');
    setIsLoaded(true);
  };
  
  const handleTimeUpdate = () => {
    // Log every 5 seconds to confirm video is playing
    if (videoRef.current && Math.floor(videoRef.current.currentTime) % 5 === 0) {
      console.log(`Video playing: ${Math.floor(videoRef.current.currentTime)}s`);
    }
  };
  
  const handleError = (e) => {
    console.error('❌ Video error:', e.target.error);
    console.error('❌ Error details:', {
      code: e.target.error?.code,
      message: e.target.error?.message,
      currentSrc: currentSrc
    });
    
    setHasError(true);
    setIsLoaded(false);
    
    // Try to load the fallback video if we haven't already
    if (fallbackSrc && currentSrc !== fallbackSrc && videoRef.current) {
      console.log('🔄 Trying fallback video source:', fallbackSrc);
      setCurrentSrc(fallbackSrc);
      videoRef.current.src = fallbackSrc;
      videoRef.current.load();
    } else {
      console.error('❌ No fallback available or already tried fallback');
    }
  };
  
  // Add useEffect to log video state changes
  useEffect(() => {
    console.log('📊 Video state changed:');
    console.log('  isLoaded:', isLoaded);
    console.log('  hasError:', hasError);
    console.log('  currentSrc:', currentSrc);
  }, [isLoaded, hasError, currentSrc]);

  return (
    <div className={`video-background ${isLoaded ? 'loaded' : ''} ${hasError ? 'error' : ''} ${className}`}>
      {/* Debug info overlay (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px',
          zIndex: 1000,
          fontSize: '12px',
          borderRadius: '4px'
        }}>
          Video Debug:<br/>
          Loaded: {isLoaded ? '✅' : '❌'}<br/>
          Error: {hasError ? '❌' : '✅'}<br/>
          Current: {currentSrc?.split('/').pop()}<br/>
        </div>
      )}
      
      <video
        ref={videoRef}
        className="hero-video"
        src={currentSrc}
        autoPlay
        muted
        loop
        playsInline
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        poster={poster}
        preload="auto"
        onLoadStart={handleLoadStart}
        onCanPlay={handleCanPlay}
        onPlay={handlePlay}
        onError={handleError}
        onContextMenu={(e) => e.preventDefault()}
      >
        <p>Your browser does not support the video tag.</p>
      </video>
      
      {/* Loading indicator */}
      {!isLoaded && !hasError && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'white',
          fontSize: '18px',
          zIndex: 2
        }}>
          Loading video...
        </div>
      )}
      
      {/* Error indicator */}
      {hasError && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'white',
          fontSize: '18px',
          zIndex: 2,
          textAlign: 'center'
        }}>
          ❌ Video failed to load<br/>
          <small>Using gradient background</small>
        </div>
      )}
      
      {/* Video overlay for better text readability */}
      <div className="video-overlay"></div>
    </div>
  );
};

export default VideoBackground;
