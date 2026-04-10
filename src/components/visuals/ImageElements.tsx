"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from "remotion";
import { motion, AnimatePresence } from "framer-motion";

interface ImageAsset {
  url?: string;
  localPath?: string;
  thumbnail?: string;
  alt?: string;
  photographer?: string;
  unsplashId?: string;
}

interface ImageDisplayProps {
  images?: ImageAsset[];
  style?: "full" | "inset" | "side" | "corner";
  transition?: "fade" | "slide" | "zoom" | "crossfade";
  duration?: number;
  showCaption?: boolean;
  captionStyle?: "bottom" | "overlay" | "none";
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({
  images = [],
  style = "inset",
  transition = "fade",
  duration = 3,
  showCaption = true,
  captionStyle = "bottom",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const currentImageIndex = Math.floor(frame / (duration * fps)) % Math.max(images.length, 1);
  const progress = (frame % (duration * fps)) / (duration * fps);
  
  const currentImage = images[currentImageIndex];

  const getContainerStyle = (): React.CSSProperties => {
    const styles: Record<string, React.CSSProperties> = {
      full: { width: "100%", height: "100%", top: 0, left: 0 },
      inset: { width: "70%", height: "60%", top: "15%", left: "15%" },
      side: { width: "50%", height: "80%", top: "10%", left: "5%" },
      corner: { width: "35%", height: "30%", bottom: "20%", right: "5%" },
    };
    return styles[style] || styles.inset;
  };

  if (!currentImage) {
    return null;
  }

  const imageSrc = currentImage.localPath || currentImage.url || "";

  return (
    <div style={{ position: "absolute", ...getContainerStyle() }}>
      <AnimatePresence mode="wait">
        <motion.img
          key={currentImageIndex}
          src={imageSrc}
          alt={currentImage.alt || "Video image"}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: progress < 0.1 ? 1 : progress > 0.9 ? 1 - (progress - 0.9) * 10 : 1,
          }}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.5 }}
        />
      </AnimatePresence>
      
      {showCaption && captionStyle !== "none" && currentImage.photographer && (
        <div style={{
          position: "absolute",
          bottom: captionStyle === "bottom" ? -40 : 10,
          left: 10,
          right: 10,
          padding: "8px 12px",
          background: "rgba(0,0,0,0.7)",
          color: "#aaa",
          fontSize: "12px",
          fontFamily: "sans-serif",
          display: "flex",
          justifyContent: "space-between",
        }}>
          <span>Photo by {currentImage.photographer}</span>
          {currentImage.unsplashId && (
            <span>Unsplash</span>
          )}
        </div>
      )}
    </div>
  );
};

interface ImageComparisonProps {
  beforeImage: ImageAsset;
  afterImage: ImageAsset;
  style?: "slider" | "side-by-side" | "overlay";
}

export const ImageComparison: React.FC<ImageComparisonProps> = ({
  beforeImage,
  afterImage,
  style = "side-by-side",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, fps * 3], [0, 1], { extrapolateRight: "clamp" });

  if (style === "side-by-side") {
    return (
      <div style={{ display: "flex", width: "100%", height: "100%", gap: "10px" }}>
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <img
            src={beforeImage.localPath || beforeImage.url || ""}
            alt="Before"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(0,0,0,0.7)", padding: "4px 8px", color: "white", fontSize: "14px" }}>
            BEFORE
          </div>
        </div>
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <img
            src={afterImage.localPath || afterImage.url || ""}
            alt="After"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: progress }}
          />
          <div style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(0,0,0,0.7)", padding: "4px 8px", color: "white", fontSize: "14px" }}>
            AFTER
          </div>
        </div>
      </div>
    );
  }

  if (style === "slider") {
    const sliderPosition = progress * 100;
    
    return (
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
        <img
          src={afterImage.localPath || afterImage.url || ""}
          alt="After"
          style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", top: 0, left: 0 }}
        />
        <div style={{ width: `${sliderPosition}%`, height: "100%", position: "absolute", top: 0, left: 0, overflow: "hidden", borderRight: "3px solid #00aaff" }}>
          <img
            src={beforeImage.localPath || beforeImage.url || ""}
            alt="Before"
            style={{ width: `${100 / (progress || 0.01)}%`, height: "100%", objectFit: "cover", maxWidth: "none" }}
          />
        </div>
      </div>
    );
  }

  return null;
};

interface ImageGalleryProps {
  images: ImageAsset[];
  layout?: "grid" | "carousel" | "stack";
  autoAdvance?: boolean;
  advanceTime?: number;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  layout = "carousel",
  autoAdvance = true,
  advanceTime = 2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const currentIndex = autoAdvance 
    ? Math.floor(frame / (advanceTime * fps)) % Math.max(images.length, 1)
    : 0;

  if (layout === "carousel") {
    const offset = currentIndex * -33.33;
    
    return (
      <div style={{ 
        display: "flex", 
        width: "100%", 
        height: "100%", 
        gap: "10px",
        transform: `translateX(${offset}%)`,
        transition: "transform 0.5s ease-in-out"
      }}>
        {images.slice(0, 3).map((img, i) => (
          <div key={i} style={{ flex: "0 0 33%", height: "100%", position: "relative" }}>
            <img
              src={img.localPath || img.url || ""}
              alt={img.alt || `Image ${i}`}
              style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "4px" }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (layout === "grid") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px", width: "100%", height: "100%" }}>
        {images.slice(0, 4).map((img, i) => (
          <img
            key={i}
            src={img.localPath || img.url || ""}
            alt={img.alt || `Image ${i}`}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "4px" }}
          />
        ))}
      </div>
    );
  }

  if (layout === "stack") {
    return (
      <div style={{ width: "100%", height: "100%", position: "relative" }}>
        {images.slice(0, 3).map((img, i) => (
          <img
            key={i}
            src={img.localPath || img.url || ""}
            alt={img.alt || `Image ${i}`}
            style={{
              position: "absolute",
              top: `${i * 15}px`,
              left: `${i * 10}px`,
              width: `${100 - i * 15}%`,
              height: `${100 - i * 15}%`,
              objectFit: "cover",
              borderRadius: "8px",
              boxShadow: `0 ${i * 4}px ${i * 8}px rgba(0,0,0,0.3)`,
              zIndex: 10 - i,
            }}
          />
        ))}
      </div>
    );
  }

  return null;
};

interface ImageWithTextProps {
  image: ImageAsset;
  text?: string;
  textPosition?: "center" | "bottom" | "overlay";
  animation?: "reveal" | "typewriter" | "fade";
}

export const ImageWithText: React.FC<ImageWithTextProps> = ({
  image,
  text = "",
  textPosition = "bottom",
  animation = "fade",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <img
        src={image.localPath || image.url || ""}
        alt={image.alt || "Video image"}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      
      {text && textPosition !== "center" && (
        <div style={{
          position: "absolute",
          bottom: textPosition === "bottom" ? 0 : "auto",
          left: 0,
          right: 0,
          padding: "20px",
          background: textPosition === "bottom" ? "linear-gradient(transparent, rgba(0,0,0,0.8))" : "rgba(0,0,0,0.7)",
          color: "white",
          fontSize: "24px",
          fontWeight: "bold",
          textAlign: "center",
        }}>
          {text}
        </div>
      )}
      
      {text && textPosition === "center" && (
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          padding: "20px 40px",
          background: "rgba(0,0,0,0.8)",
          color: "white",
          fontSize: "28px",
          fontWeight: "bold",
          textAlign: "center",
          opacity: progress,
        }}>
          {text}
        </div>
      )}
    </div>
  );
};

export const imageComponents = {
  ImageDisplay,
  ImageComparison,
  ImageGallery,
  ImageWithText,
};

export type ImageComponentType = keyof typeof imageComponents;