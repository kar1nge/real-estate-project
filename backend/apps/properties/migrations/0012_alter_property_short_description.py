from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("properties", "0011_property_available_units")]

    operations = [
        migrations.AlterField(
            model_name="property",
            name="short_description",
            field=models.TextField(),
        ),
    ]
