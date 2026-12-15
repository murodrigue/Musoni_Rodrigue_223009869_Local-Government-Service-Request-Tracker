from rest_framework import serializers

from .models import Province, District, Sector, Cell


class ProvinceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Province
        fields = ["province_id", "province_name"]


class DistrictSerializer(serializers.ModelSerializer):
    class Meta:
        model = District
        fields = ["district_id", "district_name", "province"]


class SectorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sector
        fields = ["sector_id", "district", "sector_name"]


class CellSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cell
        fields = ["cell_id", "sector", "cell_name"]
