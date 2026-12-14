from django.db import models
from django.utils import timezone
from django.utils.text import slugify


class BlogPost(models.Model):
    class Category(models.TextChoices):
        BUYING = "buying", "Buying"
        SELLING = "selling", "Selling"
        INVESTING = "investing", "Property investment"
        MARKET = "market", "Market insights"
        LIVING = "living", "Home & living"

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"

    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.BUYING)
    excerpt = models.CharField(max_length=320)
    body = models.TextField(help_text="Plain text. Separate paragraphs with a blank line.")
    cover_image = models.ImageField(upload_to="blog/", blank=True, null=True)
    cover_image_alt = models.CharField(max_length=180, blank=True)
    author = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.DRAFT)
    published_at = models.DateTimeField(blank=True, null=True)
    seo_title = models.CharField(max_length=180, blank=True)
    seo_description = models.CharField(max_length=320, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-published_at", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:190] or "article"
            candidate = base
            suffix = 2
            while BlogPost.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base[:180]}-{suffix}"
                suffix += 1
            self.slug = candidate
        if self.status == self.Status.PUBLISHED and not self.published_at:
            self.published_at = timezone.now()
        if self.status == self.Status.DRAFT:
            self.published_at = None
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
