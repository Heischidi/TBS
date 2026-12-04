import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function AdminRootPage() {
  const session = await auth();
  const role = session?.user?.role;
  if (role === "ADMIN" || role === "SUPER_ADMIN") {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
}
