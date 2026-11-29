import re
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.conf import settings
from django.core import mail
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from .models import CmsPasswordResetRequest, hash_invitation_token


@override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class CmsPasswordResetTests(TestCase):
    def setUp(self):
        user_model = get_user_model()
        self.admin = user_model.objects.create_superuser(
            username="site-admin",
            email="admin@example.test",
            password="Admin-Password-For-Tests-2046!",
        )
        self.staff = user_model.objects.create_user(
            username="cms-staff",
            email="staff@example.test",
            password="Old-Staff-Password-2046!",
            is_staff=True,
            is_active=True,
        )

    def test_request_message_does_not_disclose_unknown_email(self):
        response = self.client.post(
            reverse("cms-password-reset-request"),
            {"email": "unknown@example.test"},
        )
        self.assertEqual(response.status_code, 202)
        self.assertIn("administrator will review", response.json()["detail"])
        self.assertFalse(CmsPasswordResetRequest.objects.exists())

    def test_login_cookie_expires_when_browser_closes(self):
        response = self.client.post(
            reverse("cms-login"),
            data='{"username":"cms-staff","password":"Old-Staff-Password-2046!"}',
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(settings.SESSION_EXPIRE_AT_BROWSER_CLOSE)
        session_cookie = response.cookies[settings.SESSION_COOKIE_NAME]
        self.assertFalse(session_cookie["expires"])
        self.assertFalse(session_cookie["max-age"])

    def test_staff_cannot_review_reset_requests(self):
        CmsPasswordResetRequest.objects.create(user=self.staff)
        self.client.force_login(self.staff)
        response = self.client.get(reverse("cms-password-reset-requests"))
        self.assertEqual(response.status_code, 403)

    def test_admin_approval_emails_one_time_link_and_reset_completes(self):
        request_response = self.client.post(
            reverse("cms-password-reset-request"),
            {"email": self.staff.email},
        )
        self.assertEqual(request_response.status_code, 202)
        reset_request = CmsPasswordResetRequest.objects.get(user=self.staff)
        self.assertEqual(reset_request.status, CmsPasswordResetRequest.Status.PENDING)

        self.client.force_login(self.admin)
        queue_response = self.client.get(reverse("cms-password-reset-requests"))
        self.assertEqual(queue_response.status_code, 200)
        self.assertEqual(len(queue_response.json()["results"]), 1)

        approval_response = self.client.post(
            reverse("cms-password-reset-approve", args=[reset_request.pk]),
            {},
        )
        self.assertEqual(approval_response.status_code, 200)
        reset_request.refresh_from_db()
        self.assertEqual(reset_request.status, CmsPasswordResetRequest.Status.APPROVED)
        self.assertEqual(reset_request.reviewed_by, self.admin)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, [self.staff.email])

        match = re.search(r"/manage/reset-password/([A-Za-z0-9]+)(?:\s|$)", mail.outbox[0].body)
        self.assertIsNotNone(match)
        token = match.group(1)
        self.assertEqual(reset_request.token_hash, hash_invitation_token(token))

        new_password = "Mango-Zebra-Lantern-Bridge-2046!"
        reset_response = self.client.post(
            reverse("cms-password-reset"),
            {"token": token, "password": new_password, "confirm_password": new_password},
        )
        self.assertEqual(reset_response.status_code, 200)
        reset_request.refresh_from_db()
        self.assertEqual(reset_request.status, CmsPasswordResetRequest.Status.COMPLETED)
        self.staff.refresh_from_db()
        self.assertTrue(self.staff.check_password(new_password))

        replay_response = self.client.post(
            reverse("cms-password-reset"),
            {"token": token, "password": new_password, "confirm_password": new_password},
        )
        self.assertEqual(replay_response.status_code, 400)

    def test_reset_link_expires(self):
        reset_request = CmsPasswordResetRequest.objects.create(
            user=self.staff,
            status=CmsPasswordResetRequest.Status.APPROVED,
            token_hash=hash_invitation_token("expired-token"),
            expires_at=timezone.now() - timedelta(minutes=1),
        )
        response = self.client.post(
            reverse("cms-password-reset"),
            {
                "token": "expired-token",
                "password": "Mango-Zebra-Lantern-Bridge-2046!",
                "confirm_password": "Mango-Zebra-Lantern-Bridge-2046!",
            },
        )
        self.assertEqual(response.status_code, 400)
        self.staff.refresh_from_db()
        self.assertTrue(self.staff.check_password("Old-Staff-Password-2046!"))
        self.assertNotEqual(reset_request.status, CmsPasswordResetRequest.Status.COMPLETED)
