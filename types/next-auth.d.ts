import { DefaultSession, DefaultUser } from "next-auth"
import { JWT, DefaultJWT } from "next-auth/jwt"

declare module "next-auth" {
    interface Session {
        user: {
            id: string
            role: string
            sppg_id: string | null
            sppg_name: string | null
        } & DefaultSession["user"]
    }

    interface User extends DefaultUser {
        role: string
        sppg_id: string | null
        sppg_name: string | null
    }
}

declare module "next-auth/jwt" {
    interface JWT extends DefaultJWT {
        id: string
        role: string
        sppg_id: string | null
        sppg_name: string | null
    }
}
