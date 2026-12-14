from rest_framework import serializers
from .models import BlogPost


class BlogPostSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            "id", "title", "slug", "category", "category_label", "excerpt", "body",
            "cover_image", "cover_image_alt", "author", "status", "published_at",
            "seo_title", "seo_description", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "published_at", "created_at", "updated_at"]

    def validate_slug(self, value):
        if value and BlogPost.objects.filter(slug=value).exclude(pk=getattr(self.instance, "pk", None)).exists():
            raise serializers.ValidationError("This URL name is already in use.")
        return value
