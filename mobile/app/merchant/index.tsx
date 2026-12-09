import AdminResourceList from "@/components/admin/admin-resource-list";

export default function MerchantWorkspace() {
  return <AdminResourceList title="Assigned bookings" description="Bookings assigned to your merchant account. Customer and payment details are restricted to the information returned by the booking API." endpoint="bookings/bookings/" emptyMessage="No bookings have been assigned to your account yet." />;
}
