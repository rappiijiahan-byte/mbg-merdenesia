import NextAuth, { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email dan password harus diisi")
                }

                // Find user by email
                const user = await prisma.user.findUnique({
                    where: { email: credentials.email },
                    include: { sppg: true }
                })

                if (!user) {
                    throw new Error("Email atau password salah")
                }

                if (!user.is_active) {
                    throw new Error("Akun Anda tidak aktif. Hubungi administrator.")
                }

                // Verify password
                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                )

                if (!isPasswordValid) {
                    throw new Error("Email atau password salah")
                }

                // Return user data for session
                return {
                    id: user.id,
                    email: user.email,
                    name: user.full_name,
                    role: user.role,
                    sppg_id: user.sppg_id,
                    sppg_name: user.sppg?.nama_sppg || null,
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.role = user.role
                token.sppg_id = user.sppg_id
                token.sppg_name = user.sppg_name
            }
            return token
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string
                session.user.role = token.role as string
                session.user.sppg_id = token.sppg_id as string | null
                session.user.sppg_name = token.sppg_name as string | null
            }
            return session
        }
    },
    pages: {
        signIn: "/login",
    },
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    secret: process.env.NEXTAUTH_SECRET,
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
