import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET
    })

    const { pathname } = request.nextUrl

    // Public routes
    if (pathname === '/login' || pathname.startsWith('/api/auth')) {
        if (token && pathname === '/login') {
            // Redirect logged-in users away from login page
            const role = token.role as string
            const redirectUrl = role === 'KOPERASI'
                ? '/admin-koperasi'
                : '/admin-sppg'
            return NextResponse.redirect(new URL(redirectUrl, request.url))
        }
        return NextResponse.next()
    }

    // Protected routes - require authentication
    if (!token) {
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
    }

    const role = token.role as string

    // Role-based access control
    if (pathname.startsWith('/admin-koperasi')) {
        if (role !== 'KOPERASI') {
            return NextResponse.redirect(new URL('/admin-sppg', request.url))
        }
    }

    if (pathname.startsWith('/admin-sppg')) {
        if (role !== 'SPPG') {
            return NextResponse.redirect(new URL('/admin-koperasi', request.url))
        }
    }

    // Redirect root to appropriate dashboard
    if (pathname === '/') {
        const redirectUrl = role === 'KOPERASI'
            ? '/admin-koperasi'
            : '/admin-sppg'
        return NextResponse.redirect(new URL(redirectUrl, request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        '/',
        '/admin-koperasi/:path*',
        '/admin-sppg/:path*',
        '/login',
    ],
}
