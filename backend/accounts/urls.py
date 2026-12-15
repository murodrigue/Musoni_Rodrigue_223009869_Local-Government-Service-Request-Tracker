from django.urls import path
from .views import RegisterProfileView, ProfileView
from .admin_views import AdminOverviewView, AdminUserListView, AdminUserStatusView

urlpatterns = [
    path("register/", RegisterProfileView.as_view(), name="register-profile"),
    path("profile/", ProfileView.as_view(), name="citizen-profile"),
    path("admin/overview/", AdminOverviewView.as_view(), name="admin-overview"),
    path("admin/users/", AdminUserListView.as_view(), name="admin-user-list"),
    path("admin/users/<uuid:user_id>/status/", AdminUserStatusView.as_view(), name="admin-user-status"),
]
