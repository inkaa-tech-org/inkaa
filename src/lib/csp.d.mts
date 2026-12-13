export interface CspOptions {
  isMeta?: boolean;
  isLocalHttp?: boolean;
  contactEndpoint?: string;
  turnstileKey?: string;
}

export function resolveAllowedOrigin(rawUrl: string | undefined): string | null;

export function buildCspHeader(options?: CspOptions): string;

export function buildSecurityHeaders(options?: Omit<CspOptions, 'isMeta'>): Record<string, string>;

export function buildHeadersFileContent(
  options?: Pick<CspOptions, 'contactEndpoint' | 'turnstileKey'>
): string;
