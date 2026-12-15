from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Province, District, Sector, Cell
from .serializers import (
    ProvinceSerializer,
    DistrictSerializer,
    SectorSerializer,
    CellSerializer,
)


class ProvinceListView(generics.ListAPIView):
    queryset = Province.objects.all().order_by("province_name")
    serializer_class = ProvinceSerializer
    permission_classes = [AllowAny]


class DistrictListView(generics.ListAPIView):
    serializer_class = DistrictSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = District.objects.all()
        province_id = self.request.query_params.get("province_id")

        if province_id:
            queryset = queryset.filter(province_id=province_id)

        return queryset.order_by("district_name")


class SectorListView(generics.ListAPIView):
    serializer_class = SectorSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Sector.objects.select_related("district").all()
        district_id = self.request.query_params.get("district_id")

        if district_id:
            queryset = queryset.filter(district_id=district_id)

        return queryset.order_by("sector_name")


class CellListView(generics.ListAPIView):
    serializer_class = CellSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Cell.objects.select_related("sector").all()
        sector_id = self.request.query_params.get("sector_id")

        if sector_id:
            queryset = queryset.filter(sector_id=sector_id)

        return queryset.order_by("cell_name")
