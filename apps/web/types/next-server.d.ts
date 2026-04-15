declare module 'next/server' {
  export class NextResponse extends Response {
    static json(body: unknown, init?: ResponseInit): NextResponse;
    static next(init?: { request?: { headers?: Headers } }): NextResponse;
    static redirect(url: string | URL, init?: number | ResponseInit): NextResponse;

    cookies: {
      get(name: string): { value: string } | undefined;
      set(name: string, value: string, options?: Record<string, unknown>): void;
      delete(name: string): void;
    };
  }

  export type NextRequest = Request & {
    cookies: {
      get(name: string): { value: string } | undefined;
    };
    nextUrl: URL;
  };
}