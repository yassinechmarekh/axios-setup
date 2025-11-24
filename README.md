# Axios Configuration for MERN with Next.js

This project demonstrates a robust Axios configuration for MERN (MongoDB, Express, React, Node.js) applications built with Next.js 16. It features a dual-instance setup (Client & Server) with advanced interceptors for handling authentication, including automatic token injection and seamless token refreshing.

The project is designed to work with the **Resume Dot** backend.

## Features

- **Next.js 16 App Router Support**: Optimized for both Server Components and Client Components.
- **Dual Axios Instances**:
  - `axios-client.ts`: For Client Components, using `js-cookie` for token management.
  - `axios-server.ts`: For Server Components, using `next/headers` for secure cookie access.
- **Automatic Token Injection**: Request interceptors automatically attach the `Authorization: Bearer <token>` header.
- **Smart Error Handling**:
  - **401 Unauthorized Handling**: Response interceptors catch 401 errors.
  - **Token Refresh Queue**: Handles concurrent requests during token refresh to prevent multiple refresh calls.
  - **Automatic Retry**: Retries the original request after a successful token refresh.
- **Type-Safe**: Built with TypeScript for robust development.

## Backend

This project uses the **Resume Dot** backend. You can find the repository here:
[https://github.com/yassinechmarekh/resume-dot](https://github.com/yassinechmarekh/resume-dot)

## Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **HTTP Client**: Axios
- **State/Cookie Management**: `js-cookie` (Client), `next/headers` (Server)

## Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/yassinechmarekh/axios-setup.git
    cd client
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```

## Configuration

Create a `.env.local` file in the root of the `client` directory and add the following environment variables:

```env
# The URL of your backend API
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# The URL of your Next.js client (used for server-side cookie setting routes if applicable)
NEXT_PUBLIC_CLIENT_URL=http://localhost:3000
```

> **Note**: Ensure your backend is running and accessible at `NEXT_PUBLIC_API_URL`.

## Usage

### Client Components

Use the `api` instance from `@/lib/axios-client` for requests made from Client Components (e.g., `useClient`, `useEffect`, event handlers).

```typescript
"use client";

import api from "@/lib/axios-client";
import { useEffect } from "react";

export default function UserProfile() {
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/users/profile");
        console.log(response.data);
      } catch (error) {
        console.error("Failed to fetch profile", error);
      }
    };

    fetchProfile();
  }, []);

  return <div>Check console for user data</div>;
}
```

### Server Components

Use the `api` instance from `@/lib/axios-server` for requests made from Server Components (e.g., `page.tsx`, `layout.tsx`).

```typescript
import api from "@/lib/axios-server";

export default async function DashboardPage() {
  try {
    const response = await api.get("/dashboard/stats");
    const stats = response.data;

    return (
      <div>
        <h1>Dashboard</h1>
        <pre>{JSON.stringify(stats, null, 2)}</pre>
      </div>
    );
  } catch (error) {
    return <div>Error loading dashboard</div>;
  }
}
```

## Authentication Flow

1.  **Login**: When a user logs in, your backend should return an `accessToken` and a `refreshToken`.
2.  **Storage**:
    - `accessToken` is stored in a cookie (accessible by client and server).
    - `refreshToken` is stored in an HTTP-only cookie (secure).
3.  **Interceptors**:
    - **Request**: Checks for `accessToken` in cookies and adds it to the `Authorization` header.
    - **Response (401)**: If a request fails with 401:
      1.  The interceptor pauses the request.
      2.  It attempts to refresh the token using the `refreshToken`.
      3.  If successful, it updates the `accessToken` cookie and retries the original request.
      4.  If refresh fails, it redirects to login or rejects the promise.
