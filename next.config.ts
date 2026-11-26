import type { NextConfig } from "next";

// `npm run demo` ile çalışınca Firebase yerine yerel demo veritabanı kullanılır.
const demo = process.env.NEXT_PUBLIC_DEMO === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(demo
    ? {
        turbopack: {
          resolveAlias: {
            "firebase/firestore": "./src/demo/firestore.ts",
            "firebase/auth": "./src/demo/auth.ts",
            "firebase/storage": "./src/demo/storage.ts",
          },
        },
      }
    : {}),
};

export default nextConfig;
