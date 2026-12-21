from django.db import migrations, models


def seed_positions(apps, schema_editor):
    Position = apps.get_model("team", "TeamPosition")
    Member = apps.get_model("team", "TeamMember")
    defaults = {
        "managing_director": "Managing Director", "sales_manager": "Sales Manager",
        "property_consultant": "Property Consultant", "marketing_lead": "Marketing Lead",
        "customer_relations": "Customer Relations Officer", "operations_manager": "Operations Manager",
    }
    for code in Member.objects.values_list("position", flat=True).distinct():
        defaults.setdefault(code, code.replace("_", " ").title())
    for code, name in defaults.items():
        Position.objects.get_or_create(code=code, defaults={"name": name})


class Migration(migrations.Migration):
    dependencies = [("team", "0001_initial")]
    operations = [
        migrations.CreateModel(
            name="TeamPosition",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("code", models.CharField(max_length=50, unique=True)),
                ("name", models.CharField(max_length=100, unique=True)),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.AlterField(model_name="teammember", name="position", field=models.CharField(max_length=50)),
        migrations.RunPython(seed_positions, migrations.RunPython.noop),
    ]
