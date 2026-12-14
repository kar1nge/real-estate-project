import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = []
    operations = [
        migrations.CreateModel(
            name="BlogPost",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=180)),
                ("slug", models.SlugField(blank=True, max_length=200, unique=True)),
                ("category", models.CharField(choices=[("buying", "Buying"), ("selling", "Selling"), ("investing", "Property investment"), ("market", "Market insights"), ("living", "Home & living")], default="buying", max_length=20)),
                ("excerpt", models.CharField(max_length=320)),
                ("body", models.TextField(help_text="Plain text. Separate paragraphs with a blank line.")),
                ("cover_image", models.ImageField(blank=True, null=True, upload_to="blog/")),
                ("cover_image_alt", models.CharField(blank=True, max_length=180)),
                ("author", models.CharField(blank=True, max_length=120)),
                ("status", models.CharField(choices=[("draft", "Draft"), ("published", "Published")], default="draft", max_length=12)),
                ("published_at", models.DateTimeField(blank=True, null=True)),
                ("seo_title", models.CharField(blank=True, max_length=180)),
                ("seo_description", models.CharField(blank=True, max_length=320)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"ordering": ["-published_at", "-created_at"]},
        ),
    ]
