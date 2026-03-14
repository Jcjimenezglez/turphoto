/**
 * Curated images for the Home gallery.
 * Use `make` to prioritize: "cybertruck" first, then "tesla", then others.
 * Order preserves variation (no 2+ same shot type adjacent).
 */
export type DesktopGridPlacement = {
  colStart?: number;
  colSpan: number;
  rowStart?: number;
  rowSpan?: number;
  /** Aspect horizontal como en mobile (ej. "3/1") para 2 cols x 1 fila */
  aspect?: "3/1";
  /** Dimensiones fijas [width, height] en px (ej. [570, 209.25]) */
  sizePx?: [number, number];
};

const GALLERY_ENTRIES: {
  url: string;
  row?: number;
  make?: "cybertruck" | "tesla";
  span?: "2x2";
  grid?: DesktopGridPlacement;
  flip?: boolean;
}[] = [
  { url: "/gallery/ju_front_3_4-e43a1093-01cb-4a52-91a9-8829d055da07.png", row: 0 },
  { url: "/gallery/ju_front_3_4-09196378-9198-4b77-b466-69b539dfe67e.png", row: 1, span: "2x2", grid: { colStart: 2, colSpan: 2, rowStart: 1, rowSpan: 2 } },
  { url: "/gallery/ju_rear_3_4-8198bbc5-425c-4a63-b0a4-1198c67d5163.png", make: "cybertruck" },
  { url: "/gallery/ju_rear_3_4-4180b3ad-2064-455d-a973-132d4db03716.png", make: "tesla", grid: { colSpan: 1, rowSpan: 2, sizePx: [279, 430.5] } },
  { url: "/gallery/ju_front-4cd9012f-3137-4015-aca1-c0b7978f05b8.png", make: "tesla" },
  { url: "/gallery/ju_rear_3_4-e6d49fe1-2689-4a44-a1ce-6253ae3caf3d.png", make: "tesla" },
  { url: "/gallery/ju_front_3_4-d7cce60d-313d-4a1e-a2bd-06494d9d490d.png", grid: { colSpan: 2, aspect: "3/1", sizePx: [570, 209.25] } },
  { url: "/gallery/ju_rear_3_4-00cbbdf9-81bd-4f25-afd1-13446bb3d47c.png" },
  { url: "/gallery/ju_front_3_4-790d63e0-3d75-4d42-b4e8-3728616ce480.png" },
  { url: "/gallery/ju_front-e807f23d-7b05-49ab-ac22-c8fcc2ff941d.png", grid: { colSpan: 1, rowSpan: 2, sizePx: [279, 430.5] } },
  { url: "/gallery/ju_rear_3_4-0f701937-83d0-4208-bfde-01cec7066917.png" },
  { url: "/gallery/ju_front_3_4-02941ee2-920d-4ca6-8cd8-1b9b74ee2ed3.png", grid: { colSpan: 2, rowSpan: 2 } },
  { url: "/gallery/ju_rear_3_4-d13c8527-0ec7-45b3-8e8e-f441b03fc99c.png" },
  { url: "/gallery/ju_front_3_4-26c39404-a86d-4387-b6bb-c7a50466b841.png", grid: { colSpan: 2, aspect: "3/1", sizePx: [570, 209.25] } },
  { url: "/gallery/ju_front-45ccc87b-4347-470d-952a-9530dd9cd7c2.png" },
  { url: "/gallery/ju_rear_3_4-438773e0-1961-4364-85f4-7f84a66b934b.png" },
  { url: "/gallery/ju_front_3_4-6f111867-8d65-44bd-adad-1cd526c48310.png" },
  { url: "/gallery/ju_front_3_4-5bb17b02-35a6-46fe-9169-16ae92622c9a.webp", grid: { colStart: 4, colSpan: 1, rowStart: 6 } },
];

const makeOrder = (m: string | undefined) =>
  m === "cybertruck" ? 0 : m === "tesla" ? 1 : 2;

const sorted = [...GALLERY_ENTRIES].sort(
  (a, b) => {
    if (a.row !== undefined && b.row !== undefined) return a.row - b.row;
    if (a.row !== undefined) return -1;
    if (b.row !== undefined) return 1;
    return makeOrder(a.make) - makeOrder(b.make);
  }
);

export const HOME_GALLERY_IMAGES: string[] = sorted.map((e) => e.url);
export const HOME_GALLERY_ENTRIES: {
  url: string;
  span?: "2x2";
  grid?: DesktopGridPlacement;
  flip?: boolean;
}[] = sorted.map((e) => ({ url: e.url, span: e.span, grid: e.grid, flip: e.flip }));
