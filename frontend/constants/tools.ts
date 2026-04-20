export type ToolMetadata = {
  id: string;
  title: string;
  description: string;
  icon: string;
  href: string;
  heroImage: string;
  color: "purple" | "blue" | "pink" | "cyan";
  isFree?: boolean;
};

export const TOOL_METADATA: ToolMetadata[] = [
  {
    id: "image-compression",
    title: "Image Compression",
    description: "Lossless compression and resizing for high-performance web delivery.",
    icon: "IMG",
    href: "/tools/image-compression",
    heroImage: "/images/hero-image-compression.webp",
    color: "purple",
    isFree: true,
  },
  {
    id: "video-to-gif",
    title: "Video to GIF",
    description: "Instantly convert video clips into optimized, shareable GIFs.",
    icon: "GIF",
    href: "/tools/video-to-gif",
    heroImage: "/images/hero-video-gif.webp",
    color: "blue",
  },
  {
    id: "background-remover",
    title: "Background Remover",
    description: "Pro-grade Neural background isolation for products and portraits.",
    icon: "BG",
    href: "/tools/background-remover",
    heroImage: "/images/hero-bg-remover.webp",
    color: "pink",
  },
  {
    id: "audio-extractor",
    title: "Audio Extractor",
    description: "High-fidelity audio extraction from any video source.",
    icon: "AUD",
    href: "/tools/audio-extractor",
    heroImage: "/images/hero-audio-extractor.webp",
    color: "cyan",
  },
  {
    id: "quiz-maker",
    title: "Quiz Maker",
    description: "Generate structured interactive quizzes from any topic using Large Language Synthesis.",
    icon: "QZ",
    href: "/tools/quiz-maker",
    heroImage: "/images/hero-quiz-maker.webp",
    color: "purple",
  },
  {
    id: "seo-auditor",
    title: "SEO Auditor",
    description: "Comprehensive SEO health checks and performance analysis.",
    icon: "SEO",
    href: "/tools/seo-auditor",
    heroImage: "/images/hero-seo-auditor.webp",
    color: "blue",
    isFree: true,
  },
  {
    id: "image-upscale",
    title: "AI Image Upscaler",
    description: "Multi-order Super-Resolution with detail restoration and denoising.",
    icon: "HD",
    href: "/tools/image-upscale",
    heroImage: "/images/hero-image-upscale.webp",
    color: "cyan",
  },
];
