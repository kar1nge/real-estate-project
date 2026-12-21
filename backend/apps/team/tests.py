from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import TeamMember, TeamPosition


class TeamPositionTests(APITestCase):
    def setUp(self):
        self.staff = get_user_model().objects.create_user(username="staff", is_staff=True)
        self.client.force_authenticate(self.staff)

    def test_position_is_reusable_for_multiple_employees(self):
        response = self.client.post("/api/team/positions/", {"name": "Leasing Officer"}, format="json")
        self.assertEqual(response.status_code, 201)
        code = response.data["code"]
        self.assertTrue(TeamPosition.objects.filter(code=code).exists())
        for name in ("First", "Second"):
            result = self.client.post("/api/team/manage/", {"name": name, "position": code, "bio": "Profile"}, format="json")
            self.assertEqual(result.status_code, 201, result.data)
            self.assertEqual(result.data["position_display"], "Leasing Officer")
        self.assertEqual(TeamMember.objects.filter(position=code).count(), 2)

    def test_positions_require_staff_and_reject_duplicates(self):
        self.client.force_authenticate(None)
        self.assertIn(self.client.post("/api/team/positions/", {"name": "New"}, format="json").status_code, (401, 403))
        self.client.force_authenticate(self.staff)
        self.client.post("/api/team/positions/", {"name": "Leasing Officer"}, format="json")
        self.assertEqual(self.client.post("/api/team/positions/", {"name": "Leasing Officer"}, format="json").status_code, 400)
