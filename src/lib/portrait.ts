import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type PortraitState = {
  portrait: string | null;
  hydrated: boolean;
  error: string | null;
  setPortrait: (portrait: string | null) => void;
  setError: (error: string | null) => void;
};

export const usePortraitStore = create<PortraitState>()(
  persist(
    (set) => ({
      portrait: null,
      hydrated: false,
      error: null,
      setPortrait: (portrait) => set({ portrait, error: null }),
      setError: (error) => set({ error }),
    }),
    {
      name: "etoile-portrait",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ portrait: state.portrait }),
      merge: (persisted, current) => {
        const stored = persisted as { portrait?: unknown } | undefined;
        const portrait =
          typeof stored?.portrait === "string" && stored.portrait.startsWith("data:image/")
            ? stored.portrait
            : null;
        return { ...current, portrait };
      },
      onRehydrateStorage: () => () => {
        usePortraitStore.setState({ hydrated: true });
      },
    },
  ),
);

function fileToPortrait(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const max = 640;
      const scale = Math.min(1, max / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("อ่านรูปไม่สำเร็จ"));
        return;
      }
      context.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("อ่านรูปไม่สำเร็จ ลองใช้ไฟล์ JPG หรือ PNG"));
    };
    image.src = url;
  });
}

export async function savePortraitFile(file: File): Promise<void> {
  if (!file.type.startsWith("image/")) {
    usePortraitStore.getState().setError("วางได้เฉพาะไฟล์รูป");
    return;
  }
  try {
    const portrait = await fileToPortrait(file);
    usePortraitStore.getState().setPortrait(portrait);
  } catch (error) {
    const message = error instanceof Error ? error.message : "อ่านรูปไม่สำเร็จ";
    usePortraitStore.getState().setError(message);
  }
}
