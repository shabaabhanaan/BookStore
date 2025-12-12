// Video Background Options Configuration
// Easy way to switch between different bookstore videos

export const videoOptions = {
  // Current: Local hero video with fallback
  current: {
    src: "https://videos.pexels.com/video-files/4778336/4778336-uhd_2560_1440_25fps.mp4",
    fallbackSrc: "/videos/hero-video.mp4",
    poster: "/images/hero-poster.svg",
    description: "Bookstore video background - woman reading in library"
  },

  // Alternative options with people in bookstore/library settings
  alternatives: {
    womanInLibrary: {
      src: "https://videos.pexels.com/video-files/7520155/7520155-hd_1920_1080_25fps.mp4",
      poster: "/images/bookstore-poster.svg",
      description: "Young woman browsing books in a cozy library"
    },

    personBrowsing: {
      src: "https://videos.pexels.com/video-files/6195199/6195199-hd_1920_1080_30fps.mp4",
      poster: "/images/bookstore-poster.svg",
      description: "Person browsing through books in a bookstore"
    },

    readingCorner: {
      src: "https://videos.pexels.com/video-files/5745201/5745201-hd_1920_1080_25fps.mp4",
      poster: "/images/bookstore-poster.svg",
      description: "Peaceful reading corner with soft lighting"
    },

    bookstoreCustomer: {
      src: "https://videos.pexels.com/video-files/4816639/4816639-hd_1920_1080_25fps.mp4",
      poster: "/images/bookstore-poster.svg", 
      description: "Customer exploring books in a modern bookstore"
    },

    vintageLibrary: {
      src: "https://videos.pexels.com/video-files/6077895/6077895-hd_1920_1080_30fps.mp4",
      poster: "/images/bookstore-poster.svg",
      description: "Classic library atmosphere with vintage charm"
    }
  },

  // Fallback options (no people, just atmosphere)
  fallbacks: {
    calmBookstore: {
      src: "https://videos.pexels.com/video-files/6546095/6546095-hd_1920_1080_30fps.mp4",
      poster: "/images/bookstore-poster.svg",
      description: "Calm bookstore interior with warm lighting"
    },

    bookShelves: {
      src: "https://videos.pexels.com/video-files/4816628/4816628-hd_1920_1080_25fps.mp4",
      poster: "/images/bookstore-poster.svg",
      description: "Beautiful bookshelf panning shot"
    }
  }
};

// Helper function to get video by key
export const getVideoByKey = (category, key) => {
  if (category === 'current') return videoOptions.current;
  return videoOptions[category]?.[key] || videoOptions.current;
};

// Get current video configuration
export const getCurrentVideo = () => videoOptions.current;

// Easy way to switch - just change this line:
// Using local video first to ensure it works
export const selectedVideo = {
  src: "/videos/hero-video.mp4",
  fallbackSrc: "https://videos.pexels.com/video-files/4778336/4778336-uhd_2560_1440_25fps.mp4",
  poster: "/images/hero-poster.svg",
  description: "Local bookstore video background"
};
// Original options:
// export const selectedVideo = videoOptions.current;
// To switch, change to: videoOptions.alternatives.womanInLibrary
// Or: videoOptions.alternatives.personBrowsing
