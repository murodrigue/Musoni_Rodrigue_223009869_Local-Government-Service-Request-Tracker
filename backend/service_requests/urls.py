from django.urls import path

from .views import (
    ServiceCategoryListView,
    ServiceRequestCreateView,
    PublicRequestTrackingView,
    MyServiceRequestListView,
    MyServiceRequestDetailView,
    ClerkRequestListView,
    ClerkRequestDetailView,
    ClerkRequestStatusUpdateView,
)

urlpatterns = [
    path("categories/", ServiceCategoryListView.as_view(), name="service-category-list"),
    path("requests/", ServiceRequestCreateView.as_view(), name="service-request-create"),

    path("clerk/requests/", ClerkRequestListView.as_view(), name="clerk-request-list"),
    path("clerk/requests/<int:request_id>/", ClerkRequestDetailView.as_view(), name="clerk-request-detail"),
    path("clerk/requests/<int:request_id>/status/", ClerkRequestStatusUpdateView.as_view(), name="clerk-request-status-update"),

    path("requests/mine/", MyServiceRequestListView.as_view(), name="my-service-requests"),
    path("requests/<int:request_id>/", MyServiceRequestDetailView.as_view(), name="my-service-request-detail"),
    path("track/<str:reference>/", PublicRequestTrackingView.as_view(), name="public-request-tracking"),
]
