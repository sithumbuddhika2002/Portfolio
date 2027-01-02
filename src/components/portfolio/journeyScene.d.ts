export function createJourney(
  canvas: HTMLCanvasElement,
  titles: string[],
): {
  draw(position: number, time: number, x: number, y: number, zoom: number): void;
  dispose(): void;
};
