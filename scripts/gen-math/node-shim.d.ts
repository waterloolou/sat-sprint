// Minimal ambient types so `npx tsc --noEmit` passes for these Node scripts without @types/node.
// (Safe to delete if @types/node is added to the project.)
declare module 'node:fs' {
  export function readFileSync(path: string, enc: 'utf8'): string;
  export function writeFileSync(path: string, data: string): void;
  export function readdirSync(path: string): string[];
  export function mkdirSync(path: string, opts?: { recursive?: boolean }): void;
  export function statSync(path: string): { size: number };
}
declare module 'node:path' {
  export function join(...parts: string[]): string;
  export function dirname(p: string): string;
}
declare module 'node:url' {
  export function fileURLToPath(url: string): string;
}
