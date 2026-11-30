"use client";

import type { ImageLoaderProps } from "next/image";

/**
 * Custom Next.js image loader that delegates image resizing and format optimization
 * directly to the origin CDN (ImageKit, Cloudinary, Unsplash) instead of Vercel's
 * `/_next/image` proxy, avoiding Vercel Hobby quota limits (HTTP 402).
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (!src) return "";

  const q = quality || 75;

  // ImageKit.io native URL-based transformation
  if (src.startsWith("https://ik.imagekit.io/") || src.startsWith("http://ik.imagekit.io/")) {
    try {
      const url = new URL(src);
      if (url.pathname.toLowerCase().endsWith(".svg")) {
        return src;
      }
      const existingTr = url.searchParams.get("tr");
      const resizeTr = `w-${width},q-${q},f-auto`;
      url.searchParams.set("tr", existingTr ? `${existingTr}:${resizeTr}` : resizeTr);
      return url.toString();
    } catch {
      return src;
    }
  }

  // Cloudinary native CDN transformation
  if (src.startsWith("https://res.cloudinary.com/") && src.includes("/image/upload/")) {
    if (!src.includes("/image/upload/w_") && !src.includes("/image/upload/f_")) {
      return src.replace("/image/upload/", `/image/upload/w_${width},q_${q},f_auto/`);
    }
    return src;
  }

  // Unsplash native optimization
  if (src.startsWith("https://images.unsplash.com/")) {
    try {
      const url = new URL(src);
      url.searchParams.set("w", String(width));
      url.searchParams.set("q", String(q));
      url.searchParams.set("auto", "format");
      return url.toString();
    } catch {
      return src;
    }
  }

  // Local assets & other external URLs — serve directly without /_next/image
  return src;
}
