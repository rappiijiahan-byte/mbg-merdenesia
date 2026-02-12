import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "./api/auth/[...nextauth]/route"

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  // Redirect based on role
  if (session.user.role === "KOPERASI") {
    redirect("/admin-koperasi")
  } else {
    redirect("/admin-sppg")
  }
}
