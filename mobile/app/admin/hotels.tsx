import AdminResourceList from "@/components/admin/admin-resource-list";

export default function AdminHotelsScreen() {
  return <AdminResourceList title="Hotel inventory" description="Review hotel inventory managed through the backend's administrator hotel endpoint." endpoint="hotels/admin-hotels/" emptyMessage="No hotel records found." />;
}
