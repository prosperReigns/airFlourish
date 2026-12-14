
from django.urls import path
from .views import LogoutView, RegisterView, ProfileView, AgentManagementView, AgentDetailView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("agents/", AgentManagementView.as_view(), name="agent-management"),
    path("agents/<int:pk>/", AgentDetailView.as_view(), name="agent-detail"),
]
