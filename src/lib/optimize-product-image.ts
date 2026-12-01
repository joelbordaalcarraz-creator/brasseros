const targetBytes = 350 * 1024;
const maxOutputBytes = 5 * 1024 * 1024;
const qualityLevels = [0.78, 0.68, 0.58];
const maxEdge = 1600;
const minEdge = 640;

function toWebpBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Este dispositivo no pudo convertir la imagen a WebP."));
          return;
        }
        if (blob.type !== "image/webp") {
          reject(new Error("Este navegador no admite la conversión de imágenes a WebP."));
          return;
        }
        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

function asWebpFile(blob: Blob, originalName: string, lastModified: number): File {
  const baseName = originalName.replace(/\.[^.]+$/, "") || "imagen";
  return new File([blob], `${baseName}.webp`, {
    type: "image/webp",
    lastModified,
  });
}

export async function optimizeProductImageToWebp(source: File): Promise<File> {
  const image = await createImageBitmap(source);
  let smallestBlob: Blob | null = null;
  const sourceEdge = Math.max(image.width, image.height);
  let edge = Math.min(maxEdge, sourceEdge);

  try {
    while (true) {
      const scale = Math.min(1, edge / sourceEdge);
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("No se pudo preparar la imagen para optimizarla.");
      }
      context.drawImage(image, 0, 0, width, height);

      for (const quality of qualityLevels) {
        const blob = await toWebpBlob(canvas, quality);
        if (!smallestBlob || blob.size < smallestBlob.size) smallestBlob = blob;
        if (blob.size <= targetBytes) {
          return asWebpFile(blob, source.name, source.lastModified);
        }
      }

      if (edge <= minEdge) break;
      edge = Math.max(minEdge, Math.floor(edge * 0.8));
    }
  } finally {
    image.close();
  }

  if (!smallestBlob || smallestBlob.size > maxOutputBytes) {
    throw new Error("No se pudo reducir la imagen al límite máximo de 5 MB.");
  }

  return asWebpFile(smallestBlob, source.name, source.lastModified);
}
