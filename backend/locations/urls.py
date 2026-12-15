from django.urls import path

from .views import (
    ProvinceListView,
    DistrictListView,
    SectorListView,
    CellListView,
)

urlpatterns = [
    path("provinces/", ProvinceListView.as_view(), name="province-list"),
    path("districts/", DistrictListView.as_view(), name="district-list"),
    path("sectors/", SectorListView.as_view(), name="sector-list"),
    path("cells/", CellListView.as_view(), name="cell-list"),
]
