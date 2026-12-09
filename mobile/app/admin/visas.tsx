import AdminResourceList from "@/components/admin/admin-resource-list";

export default function AdminVisasScreen() {
  return <AdminResourceList title="Visa services" description="Review and manage visa service types configured in the platform." endpoint="visas/admin/visa-types/" emptyMessage="No visa service types found." />;
}
