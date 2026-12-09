import AdminResourceList from "@/components/admin/admin-resource-list";

export default function AdminBookingsScreen() {
  return <AdminResourceList title="Bookings" description="Review customer bookings across flights, hotels, transport, rentals and visa services." endpoint="bookings/bookings/" emptyMessage="No bookings found." />;
}
