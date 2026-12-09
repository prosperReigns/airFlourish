from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from app.bookings.models import Booking

User = get_user_model()
BOOKINGS_URL = "/api/bookings/bookings/"


class MerchantBookingAssignmentTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email="booking-admin@example.com",
            password="StrongPassword123",
            country="NG",
            user_type="admin",
            is_staff=True,
        )
        self.customer = User.objects.create_user(
            email="booking-customer@example.com",
            password="StrongPassword123",
            country="NG",
        )
        self.merchant = User.objects.create_user(
            email="assigned-merchant@example.com",
            password="StrongPassword123",
            country="NG",
            user_type="merchant",
        )
        self.booking = Booking.objects.create(
            user=self.customer,
            service_type="flight",
            reference_code="BOOKING-ASSIGN-001",
            total_price="125000.00",
            currency="NGN",
        )

    def test_admin_can_assign_merchant_to_booking(self):
        self.client.force_authenticate(self.admin)
        response = self.client.patch(
            f"{BOOKINGS_URL}{self.booking.pk}/",
            {"merchant": self.merchant.pk},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.booking.refresh_from_db()
        self.assertEqual(self.booking.merchant_id, self.merchant.pk)
        self.assertEqual(response.data["merchant_email"], self.merchant.email)

    def test_merchant_sees_only_assigned_bookings(self):
        self.booking.merchant = self.merchant
        self.booking.save(update_fields=["merchant"])
        self.client.force_authenticate(self.merchant)
        response = self.client.get(BOOKINGS_URL)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        rows = response.data.get("results", response.data)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["id"], self.booking.pk)

    def test_merchant_cannot_update_or_delete_assigned_booking(self):
        self.booking.merchant = self.merchant
        self.booking.save(update_fields=["merchant"])
        self.client.force_authenticate(self.merchant)
        update = self.client.patch(
            f"{BOOKINGS_URL}{self.booking.pk}/",
            {"status": "confirmed"},
            format="json",
        )
        delete = self.client.delete(f"{BOOKINGS_URL}{self.booking.pk}/")
        self.assertEqual(update.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(delete.status_code, status.HTTP_403_FORBIDDEN)

    def test_customer_cannot_assign_a_merchant(self):
        self.client.force_authenticate(self.customer)
        response = self.client.patch(
            f"{BOOKINGS_URL}{self.booking.pk}/",
            {"merchant": self.merchant.pk},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.booking.refresh_from_db()
        self.assertIsNone(self.booking.merchant_id)

    def test_admin_cannot_assign_inactive_merchant(self):
        self.merchant.is_active = False
        self.merchant.save(update_fields=["is_active"])
        self.client.force_authenticate(self.admin)
        response = self.client.patch(
            f"{BOOKINGS_URL}{self.booking.pk}/",
            {"merchant": self.merchant.pk},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.booking.refresh_from_db()
        self.assertIsNone(self.booking.merchant_id)
