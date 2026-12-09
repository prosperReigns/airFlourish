import AdminResourceList from "@/components/admin/admin-resource-list";

export default function AdminTransactionsScreen() {
  return <AdminResourceList title="Transactions" description="Review platform transaction references, amounts, currencies and statuses." endpoint="transactions/admin/transactions/" emptyMessage="No transactions found." />;
}
