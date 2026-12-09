from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase


User = get_user_model()
MERCHANTS_URL = "/api/users/admin/merchants/"


class MerchantAdministrationTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="platform-admin@example.com",
            password="StrongPassword123",
            country="NG",
            user_type="admin",
            is_staff=True,
        )
        self.customer = User.objects.create_user(
            email="customer@example.com",
            password="StrongPassword123",
            country="NG",
        )
        self.merchant = User.objects.create_user(
            email="merchant@example.com",
            password="StrongPassword123",
            country="NG",
            user_type="merchant",
        )

    def test_unauthenticated_user_cannot_list_merchants(self):
        response = self.client.get(MERCHANTS_URL)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_customer_cannot_manage_merchants(self):
        self.client.force_authenticate(self.customer)
        response = self.client.get(MERCHANTS_URL)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_lists_only_merchant_accounts(self):
        self.client.force_authenticate(self.admin)
        response = self.client.get(MERCHANTS_URL)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        rows = response.data.get("results", response.data)
        self.assertEqual([row["email"] for row in rows], ["merchant@example.com"])

    def test_admin_creates_merchant_with_hashed_password(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post(
            MERCHANTS_URL,
            {
                "email": "new-merchant@example.com",
                "password": "StrongPassword123",
                "first_name": "New",
                "last_name": "Merchant",
                "country": "NG",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        merchant = User.objects.get(email="new-merchant@example.com")
        self.assertEqual(merchant.user_type, "merchant")
        self.assertTrue(merchant.check_password("StrongPassword123"))
        self.assertFalse(merchant.is_staff)
        self.assertFalse(merchant.is_superuser)

    def test_admin_can_update_merchant_details(self):
        self.client.force_authenticate(self.admin)
        response = self.client.patch(
            f"{MERCHANTS_URL}{self.merchant.pk}/",
            {"first_name": "Updated"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.merchant.refresh_from_db()
        self.assertEqual(self.merchant.first_name, "Updated")
        self.assertEqual(self.merchant.user_type, "merchant")

    def test_delete_deactivates_merchant_instead_of_hard_deleting(self):
        self.client.force_authenticate(self.admin)
        response = self.client.delete(f"{MERCHANTS_URL}{self.merchant.pk}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.merchant.refresh_from_db()
        self.assertFalse(self.merchant.is_active)
        self.assertTrue(User.objects.filter(pk=self.merchant.pk).exists())

    def test_admin_cannot_create_merchant_without_password(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post(
            MERCHANTS_URL,
            {
                "email": "missing-password@example.com",
                "first_name": "Missing",
                "last_name": "Password",
                "country": "NG",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(User.objects.filter(email="missing-password@example.com").exists())
