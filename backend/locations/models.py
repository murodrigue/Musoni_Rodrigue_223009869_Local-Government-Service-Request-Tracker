from django.db import models


class Province(models.Model):
    province_id = models.BigAutoField(primary_key=True)
    province_name = models.CharField(max_length=100, unique=True)
    official_code = models.PositiveIntegerField(unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.province_name


class District(models.Model):
    district_id = models.BigAutoField(primary_key=True)
    province = models.ForeignKey(
        Province,
        on_delete=models.PROTECT,
        related_name="districts",
        null=True,
        blank=True
    )
    district_name = models.CharField(max_length=100, unique=True)
    official_code = models.PositiveIntegerField(unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.district_name


class Sector(models.Model):
    sector_id = models.BigAutoField(primary_key=True)
    district = models.ForeignKey(
        District,
        on_delete=models.PROTECT,
        related_name="sectors"
    )
    sector_name = models.CharField(max_length=100)
    official_code = models.PositiveIntegerField(unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["district", "sector_name"],
                name="unique_sector_per_district"
            )
        ]

    def __str__(self):
        return f"{self.sector_name} - {self.district.district_name}"


class Cell(models.Model):
    cell_id = models.BigAutoField(primary_key=True)
    sector = models.ForeignKey(
        Sector,
        on_delete=models.PROTECT,
        related_name="cells"
    )
    cell_name = models.CharField(max_length=100)
    official_code = models.PositiveIntegerField(unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["sector", "cell_name"],
                name="unique_cell_per_sector"
            )
        ]

    def __str__(self):
        return f"{self.cell_name} - {self.sector.sector_name}"
