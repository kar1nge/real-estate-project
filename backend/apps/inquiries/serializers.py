from rest_framework import serializers
from .models import Inquiry


class InquirySerializer(serializers.ModelSerializer):

    subject = serializers.CharField(required=False, allow_blank=True, max_length=255)
    message = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        property = attrs.get("property")
        title = property.title if property else "General enquiry"
        attrs["subject"] = attrs.get("subject", "").strip() or title[:255]
        attrs["message"] = attrs.get("message", "").strip() or (
            f"I would like more information about {property.title}."
            if property else "I would like to speak with your team."
        )
        return attrs

    class Meta:
        model = Inquiry
        fields = "__all__"
        read_only_fields = (
            "status", "response", "response_sent", "publish_to_faq",
            "published_faq",
            "created_at",
            "updated_at",
        )


class InquiryManagementSerializer(serializers.ModelSerializer):
    faq_category_display = serializers.CharField(source="get_faq_category_display", read_only=True)

    def validate(self, attrs):
        status = attrs.get("status", self.instance.status if self.instance else "new")
        response = attrs.get("response", self.instance.response if self.instance else "")
        publish = attrs.get("publish_to_faq", self.instance.publish_to_faq if self.instance else False)
        if status == "answered" and not (response or "").strip():
            raise serializers.ValidationError({"response": "Write a reply before marking this answered."})
        if publish and self.instance and not self.instance.subject.lower().startswith("faq question:"):
            raise serializers.ValidationError({"publish_to_faq": "Only visitor FAQ questions can be published."})
        if publish and self.instance and len(self.instance.message) > 500:
            raise serializers.ValidationError({"publish_to_faq": "This question is too long for a public FAQ (maximum 500 characters)."})
        return attrs

    class Meta:
        model = Inquiry
        fields = "__all__"
        read_only_fields = (
            "id", "property", "name", "email", "phone", "subject",
            "message", "faq_category", "faq_category_display", "response_sent",
            "published_faq", "created_at", "updated_at",
        )
