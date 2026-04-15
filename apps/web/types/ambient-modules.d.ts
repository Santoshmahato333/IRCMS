declare module 'react' {
  export type ReactNode = any;
  export type ComponentType<P = any> = any;
  export const Fragment: any;
}

declare module 'next' {
  export type Metadata = Record<string, unknown>;
}

declare module 'next/navigation' {
  export function redirect(url: string | URL): never;
}

declare module 'tailwindcss' {
  export interface Config {
    [key: string]: any;
  }
}

declare module '@prisma/client' {
  export class PrismaClient {
    [key: string]: any;
  }
}