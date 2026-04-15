declare class Buffer {
  length: number;
  static from(data: string | ArrayBuffer | Uint8Array, encoding?: BufferEncoding): Buffer;
  static from(data: Uint8Array, encoding: 'base64'): Buffer;
  toString(encoding?: BufferEncoding): string;
}

declare const Buffer: typeof Buffer;

declare const process: {
  env: Record<string, string | undefined>;
};

declare function atob(value: string): string;

declare module 'crypto' {
  export function createHash(algorithm: string): {
    update(data: string): {
      digest(encoding: 'hex'): string;
    };
  };

  export function timingSafeEqual(a: Uint8Array | Buffer, b: Uint8Array | Buffer): boolean;

  export function randomBytes(size: number): Uint8Array;
}
