import AdminResourceList from "@/components/admin/admin-resource-list";

export default function AdminTransportScreen() {
  return <AdminResourceList title="Transport operations" description="Review transport trips configured in the platform." endpoint="transport/admin/trips/" emptyMessage="No transport trips found." />;
}
