const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_API_URL');
}

export const env = {
  apiUrl,
  isDev: process.env.NODE_ENV === 'development',
} as const;
