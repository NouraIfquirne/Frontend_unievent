import type { Metadata } from "next";
import { AdminUserProfile } from "@/components/admin/users/admin-user-profile";
import { ADMIN_USERS } from "@/lib/admin-users-data";

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = ADMIN_USERS.find((u) => u.id === params.id);
  return {
    title: user ? `Profil — ${user.name}` : "Profil utilisateur",
  };
}

export default function AdminUserProfilePage({ params }: Props) {
  return <AdminUserProfile userId={params.id} />;
}
