from pathlib import Path
from tempfile import TemporaryDirectory

from django.test import TestCase, override_settings
from .models import BlogPost


class PublicBlogRouteTests(TestCase):
    def test_published_article_is_available_at_its_public_url(self):
        post = BlogPost.objects.create(title="Market guide", excerpt="Introduction", body="Article text", status="published")
        draft = BlogPost.objects.create(title="Private draft", excerpt="Private", body="Draft text")
        with TemporaryDirectory() as directory:
            Path(directory, "index.html").write_text('<html><head><title>Site</title></head><body><div id="root"></div></body></html>', encoding="utf-8")
            with override_settings(FRONTEND_DIST_DIR=Path(directory)):
                for suffix in ("", "/"):
                    response = self.client.get(f"/blog/{post.slug}{suffix}")
                    self.assertEqual(response.status_code, 200)
                    self.assertContains(response, "Article text")
                self.assertEqual(self.client.get(f"/blog/{draft.slug}/").status_code, 404)
                sitemap = self.client.get("/sitemap.xml").content.decode()
                self.assertIn(f"/blog/{post.slug}/", sitemap)
                self.assertNotIn(f"/blog/{draft.slug}/", sitemap)
