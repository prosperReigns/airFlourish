from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .merchant_views import MerchantViewSet
from .views import LogoutView, ProfileView, RegisterView

router = DefaultRouter()
router.register("admin/merchants", MerchantViewSet, basename="admin-merchants")

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("", include(router.urls)),
]
