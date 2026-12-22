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


from django.test import SimpleTestCase
from rest_framework.request import Request
from rest_framework.test import APIRequestFactory
from .pagination import PropertyPagination


class PropertyPaginationTests(SimpleTestCase):
    def test_last_page_reports_actual_page_count(self):
        paginator = PropertyPagination()
        request = Request(APIRequestFactory().get("/api/properties/?page=2"))
        result = paginator.paginate_queryset(list(range(10)), request)
        response = paginator.get_paginated_response(result)
        self.assertEqual(result, [9])
        self.assertEqual(response.data["count"], 10)
        self.assertEqual(response.data["page"], 2)
        self.assertEqual(response.data["page_size"], 9)
        self.assertEqual(response.data["total_pages"], 2)
        self.assertIsNone(response.data["next"])


class CmsPropertyPaginationTests(APITestCase):
    def test_second_page_reports_two_pages(self):
        from .models import Property, PropertyType, PropertyStatus

        staff = get_user_model().objects.create_user(username="pagination-staff", is_staff=True)
        location = Location.objects.create(name="Test location")
        property_type = PropertyType.objects.create(name="Apartment")
        status = PropertyStatus.objects.create(name="Available")
        for n in range(10):
            Property.objects.create(
                title=f"Property {n}", short_description="Summary", description="Description",
                property_type=property_type, status=status, location=location,
                starting_price=1000000, bedrooms=2, bathrooms=1,
            )
        self.client.force_authenticate(staff)
        first = self.client.get("/api/properties/manage/")
        second = self.client.get("/api/properties/manage/?page=2")
        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(first.data["total_pages"], 2)
        self.assertEqual(second.data["page"], 2)
        self.assertEqual(second.data["total_pages"], 2)
        self.assertEqual(len(second.data["results"]), 1)
        self.assertIsNone(second.data["next"])
