from rest_framework import serializers

from django.utils.text import slugify

from .models import TeamMember, TeamPosition


class TeamMemberSerializer(
    serializers.ModelSerializer
):

    position = serializers.CharField(max_length=50)

    def validate_position(self, value):
        if not TeamPosition.objects.filter(code=value).exists():
            raise serializers.ValidationError("Select an existing position.")
        return value

    position_display = serializers.CharField(
        source="get_position_display",
        read_only=True,
    )

    class Meta:

        model = TeamMember

        fields = (
            "id",
            "name",
            "position",
            "position_display",
            "bio",
            "email",
            "phone",
            "photo",
            "linkedin_url",
            "display_order",
            "is_active",
            "created_at",
            "updated_at",
        )

class TeamPositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamPosition
        fields = ("code", "name")
        read_only_fields = ("code",)

    def validate_name(self, value):
        value = value.strip()
        code = slugify(value).replace("-", "_")[:50]
        if not code or TeamPosition.objects.filter(code=code).exists():
            raise serializers.ValidationError("A position with this name already exists or the name is invalid.")
        return value

    def create(self, validated_data):
        validated_data["code"] = slugify(validated_data["name"]).replace("-", "_")[:50]
        return super().create(validated_data)
