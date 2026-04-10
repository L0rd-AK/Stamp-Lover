"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { AspectRatio } from "@/types/index";

const ASPECT_RATIO_MAP: Record<AspectRatio, number> = {
  "4:5": 4 / 5,
  "3:4": 3 / 4,
  "1:1": 1,
  "5:4": 5 / 4,
};

type CanvasSize = {
  width: number;
  height: number;
};

function getCanvasSize(aspectRatio: AspectRatio): CanvasSize {
  const ratio = ASPECT_RATIO_MAP[aspectRatio];
  const width = 360;
  return {
    width,
    height: Math.round(width / ratio),
  };
}

function cropDraw(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  destinationX: number,
  destinationY: number,
  destinationWidth: number,
  destinationHeight: number,
) {
  const imageRatio = image.width / image.height;
  const targetRatio = destinationWidth / destinationHeight;

  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = image.width;
  let sourceHeight = image.height;

  if (imageRatio > targetRatio) {
    sourceHeight = image.height;
    sourceWidth = sourceHeight * targetRatio;
    sourceX = (image.width - sourceWidth) / 2;
  } else {
    sourceWidth = image.width;
    sourceHeight = sourceWidth / targetRatio;
    sourceY = (image.height - sourceHeight) / 2;
  }

  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    destinationX,
    destinationY,
    destinationWidth,
    destinationHeight,
  );
}

function punchPerfs(ctx: CanvasRenderingContext2D, width: number, height: number, r: number) {
  const gap = Math.round(r * 0.7);
  const step = r * 2 + gap;

  const centers = (length: number) => {
    const count = Math.max(1, Math.floor((length - r * 2) / step));
    const used = count * step - gap;
    const start = (length - used) / 2 + r;

    const points: number[] = [];
    for (let i = 0; i < count; i += 1) {
      points.push(start + i * step);
    }

    return points;
  };

  const drawHole = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "black";

  const horizontalPoints = centers(width);
  const verticalPoints = centers(height);

  horizontalPoints.forEach((x) => {
    drawHole(x, 0);
    drawHole(x, height);
  });

  verticalPoints.forEach((y) => {
    drawHole(0, y);
    drawHole(width, y);
  });

  ctx.restore();
}

export function useStampCanvas(aspectRatio: AspectRatio, perfSize: number) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;

    if (!canvas || !image) {
      return;
    }

    const { width, height } = getCanvasSize(aspectRatio);
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;

    const offscreenContext = offscreen.getContext("2d");

    if (!offscreenContext) {
      return;
    }

    cropDraw(offscreenContext, image, 0, 0, width, height);

    punchPerfs(offscreenContext, width, height, perfSize);

    context.clearRect(0, 0, width, height);
    context.drawImage(offscreen, 0, 0);
  }, [aspectRatio, perfSize]);

  const loadImageFile = useCallback(
    (file: File) => {
      setError(null);

      return new Promise<void>((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
          imageRef.current = img;
          setHasImage(true);
          render();
          URL.revokeObjectURL(objectUrl);
          resolve();
        };

        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          setError("Invalid image file");
          reject(new Error("Invalid image file"));
        };

        img.src = objectUrl;
      });
    },
    [render],
  );

  const clearCanvas = useCallback(() => {
    imageRef.current = null;
    setHasImage(false);
    setError(null);

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const downloadPng = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas || !hasImage) {
      return;
    }

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "stamp.png";
    link.click();
  }, [hasImage]);

  const toBlob = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas || !hasImage) {
      return Promise.resolve<Blob | null>(null);
    }

    return new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    });
  }, [hasImage]);

  useEffect(() => {
    if (imageRef.current) {
      render();
    }
  }, [render]);

  return {
    canvasRef,
    hasImage,
    error,
    loadImageFile,
    clearCanvas,
    downloadPng,
    toBlob,
  };
}
