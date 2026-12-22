from django.core.validators import MinValueValidator
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("properties", "0012_alter_property_short_description")]

    operations = [
        migrations.AddField(
            model_name="property",
            name="area",
            field=models.DecimalField(
                max_digits=14, decimal_places=2, null=True, blank=True,
                validators=[MinValueValidator(0.01)],
            ),
        ),
        migrations.AddField(
            model_name="property",
            name="area_unit",
            field=models.CharField(
                max_length=8, default="sqft",
                choices=[("sqft", "Square feet"), ("sqm", "Square metres"), ("acre", "Acres"), ("ha", "Hectares")],
            ),
        ),
    ]
