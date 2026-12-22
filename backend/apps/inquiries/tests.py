from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from apps.faqs.models import FAQ
from .models import Inquiry


class InquiryWorkflowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = get_user_model().objects.create_user(
            username="staff", password="test-password", is_staff=True
        )

    @patch("apps.inquiries.views.send_inquiry_notification")
    def test_public_enquiry_can_omit_subject_and_message(self, notify):
        result = self.client.post("/api/inquiries/create/", {
            "name": "Client", "email": "client@example.com", "phone": "0700000000",
        }, format="json")
        self.assertEqual(result.status_code, 201)
        inquiry = Inquiry.objects.get()
        self.assertTrue(inquiry.subject)
        self.assertTrue(inquiry.message)
        notify.assert_called_once()

    @patch("apps.inquiries.signals.send_inquiry_response_email")
    def test_staff_can_answer_and_publish_faq(self, send_email):
        question = Inquiry.objects.create(
            name="Client", email="client@example.com", phone="0700000000",
            subject="FAQ question: Viewing", message="Can I book a viewing?",
        )
        self.client.force_authenticate(self.staff)
        result = self.client.patch(f"/api/inquiries/manage/{question.pk}/", {
            "response": "Yes, contact our team.", "status": "answered", "publish_to_faq": True,
        }, format="json")
        self.assertEqual(result.status_code, 200)
        question.refresh_from_db()
        self.assertTrue(question.response_sent)
        self.assertEqual(question.published_faq.question, question.message)
        self.assertTrue(FAQ.objects.get(pk=question.published_faq_id).is_active)
        send_email.assert_called_once()

    @patch("apps.inquiries.signals.send_inquiry_response_email")
    def test_private_inquiry_cannot_be_published(self, send_email):
        inquiry = Inquiry.objects.create(
            name="Client", email="client@example.com", phone="0700000000",
            subject="Private enquiry", message="Please call me.",
        )
        self.client.force_authenticate(self.staff)
        result = self.client.patch(f"/api/inquiries/manage/{inquiry.pk}/", {
            "response": "We will call.", "status": "answered", "publish_to_faq": True,
        }, format="json")
        self.assertEqual(result.status_code, 400)
        self.assertFalse(FAQ.objects.exists())
