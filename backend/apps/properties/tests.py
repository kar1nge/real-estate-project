from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Location


class LocationManagementTests(APITestCase):
    def test_staff_can_add_location_and_public_can_list(self):
        staff = get_user_model().objects.create_user(username="staff", is_staff=True)
        self.client.force_authenticate(staff)
        response = self.client.post("/api/properties/locations/", {"name": "Garden District"}, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertTrue(Location.objects.filter(slug="garden-district").exists())
        self.assertEqual(self.client.post("/api/properties/locations/", {"name": "Garden District"}, format="json").status_code, 400)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get("/api/properties/locations/").status_code, 200)
        self.assertIn(self.client.post("/api/properties/locations/", {"name": "Other"}, format="json").status_code, (401, 403))
