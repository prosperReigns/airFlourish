import uuid

from django.contrib.auth import get_user_model
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from app.bookings.models import Booking
from app.bookings.serializers import BookingSerializer
from app.core.pagination import DefaultPagination
from app.flights.models import Airport
from app.services.amadeus import AmadeusService
from app.services.booking_engine import BookingEngine
from app.security.throttles import BookingThrottle, FlightSearchThrottle
from app.users.permissions import IsAdminUserType


class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Booking.objects.none()
        user = self.request.user
        queryset = Booking.objects.select_related("user", "assigned_agent")
        if getattr(user, "user_type", None) == "admin":
            return queryset
        if getattr(user, "user_type", None) == "agent":
            return queryset.filter(assigned_agent=user)
        return queryset.filter(user=user)

    def perform_create(self, serializer):
        reference = uuid.uuid4().hex[:12].upper()
        serializer.save(user=self.request.user, reference_code=reference)

    def update(self, request, *args, **kwargs):
        return Response(
            {"detail": "Use PATCH to update booking status."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    def partial_update(self, request, *args, **kwargs):
        booking = self.get_object()
        is_admin = getattr(request.user, "user_type", None) == "admin"
        is_assigned_agent = (
            getattr(request.user, "user_type", None) == "agent"
            and booking.assigned_agent_id == request.user.id
        )
        if not (is_admin or is_assigned_agent):
            return Response(
                {"detail": "You cannot update this booking."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if not set(request.data.keys()).issubset({"status"}):
            return Response(
                {"detail": "Only booking status can be updated here."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = self.get_serializer(booking, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        return Response(
            {"detail": "Bookings cannot be deleted. Update their status instead."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    @action(
        detail=True,
        methods=["post"],
        url_path="assign-agent",
        permission_classes=[permissions.IsAuthenticated, IsAdminUserType],
    )
    def assign_agent(self, request, pk=None):
        booking = self.get_object()
        agent_id = request.data.get("agent_id")
        if agent_id in (None, ""):
            booking.assigned_agent = None
            booking.save(update_fields=["assigned_agent", "updated_at"])
            return Response(self.get_serializer(booking).data)

        User = get_user_model()
        agent = User.objects.filter(
            pk=agent_id, user_type="agent", is_active=True
        ).first()
        if not agent:
            return Response(
                {"detail": "Active agent not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        booking.assigned_agent = agent
        booking.save(update_fields=["assigned_agent", "updated_at"])
        return Response(self.get_serializer(booking).data)


class BookingCreateView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [BookingThrottle]


class FlightSearchView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [FlightSearchThrottle]

    def get(self, request):
        origin = (request.query_params.get("origin") or "").strip().upper()
        destination = (request.query_params.get("destination") or "").strip().upper()
        departure_date = request.query_params.get("departure_date")
        return_date = request.query_params.get("return_date")

        if not origin or not destination or not departure_date:
            return Response(
                {"error": "origin, destination and departure_date are required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        valid_codes = set(
            Airport.objects.filter(code__in=[origin, destination], scheduled_service=True).values_list(
                "code", flat=True
            )
        )
        if origin not in valid_codes or destination not in valid_codes:
            return Response(
                {
                    "error": (
                        "Select valid airports from the airport search results "
                        "and send their IATA codes."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        flights = AmadeusService.search_flights(
            origin, destination, departure_date, return_date
        )
        if isinstance(flights, dict) and flights.get("error"):
            return Response(flights, status=status.HTTP_502_BAD_GATEWAY)

        paginator = DefaultPagination()
        page = paginator.paginate_queryset(flights, request, view=self)
        if page is not None:
            return paginator.get_paginated_response(page)
        return Response(flights)


class CancelBookingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(id=booking_id, user=request.user)
        except Booking.DoesNotExist:
            return Response(
                {"error": "Booking not found"},
                status=status.HTTP_404_NOT_FOUND,
            )
        BookingEngine.cancel_booking(booking, reason=request.data.get("reason"))
        return Response({"message": "Booking cancelled successfully"})
