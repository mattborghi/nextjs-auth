import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function Member() {
  const session = await auth();

  if (!session) {
    redirect("/api/auth/signin?callbackUrl=/member");
  }
  return (
    <div>
      <h1>Member Server Session</h1>
      <p>Email: {session.user?.email}</p>
      <p>Role: {session.user?.role}</p>
    </div>
  );
}
