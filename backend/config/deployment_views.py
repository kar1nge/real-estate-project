"""Public health, frontend, and persistent-media endpoints for deployment."""

import mimetypes
import json
import re
from pathlib import Path
from html import escape

from django.conf import settings
from django.db import connection
from django.http import FileResponse, Http404, HttpResponse, JsonResponse
from django.utils import timezone


def health_check(request):
    """Return healthy only when the application can reach its database."""
    with connection.cursor() as cursor:
        cursor.execute("SELECT 1")
    return JsonResponse({"status": "ok"})


def robots_txt(request):
    robots_path = settings.FRONTEND_DIST_DIR / "robots.txt"
    if robots_path.is_file():
        content = robots_path.read_text(encoding="utf-8")
        content += f"\nSitemap: {request.build_absolute_uri('/sitemap.xml')}\n"
        return HttpResponse(content, content_type="text/plain")
    return HttpResponse("User-agent: *\nDisallow: /\n", content_type="text/plain")


def google_site_verification(request):
    """Serve Google's ownership verification file from the public site root."""
    verification_file = (
        settings.FRONTEND_DIST_DIR / "googleb81864fafb851b0a.html"
    )
    if not verification_file.is_file():
        raise Http404("Google verification file is not present in this deployment.")
    return HttpResponse(
        verification_file.read_text(encoding="utf-8"),
        content_type="text/html; charset=utf-8",
    )


def properties_page_fallback():
    """Provide crawlable property content before the React page loads."""
    from apps.properties.models import Property

    properties = (
        Property.objects.filter(
            publication_status="published",
        )
        .select_related("location", "property_type")
        .order_by("homepage_order", "title")[:30]
    )
    listing_items = []
    for property_obj in properties:
        property_url = f"/properties/{escape(property_obj.slug, quote=True)}/"
        title = escape(property_obj.title)
        property_type = escape(property_obj.property_type.name)
        location = escape(property_obj.location.name)
        description = escape(
            (property_obj.short_description or property_obj.description)[:200]
        )
        price = f"KSh {property_obj.starting_price:,.0f}"
        units = property_obj.available_units
        availability = (
            f'{units} available {"unit" if units == 1 else "units"}'
            if units > 0
            else "Sold out"
        )
        listing_items.append(
            "<li>"
            f'<h2><a href="{property_url}">{title}</a></h2>'
            f"<p>{property_type} in {location} · Starting at {price}</p>"
            f"<p>{description}</p>"
            f"<p>{availability}</p>"
            f'<a href="{property_url}">View {title}</a>'
            "</li>"
        )

    return (
        '<main aria-label="Properties for sale in Nairobi">'
        "<h1>Properties for Sale in Nairobi</h1>"
        "<p>Explore available homes and property opportunities from NduKaWa Properties.</p>"
        "<section><h2>Available properties</h2>"
        f"<ul>{''.join(listing_items)}</ul></section>"
        "</main>"
    )


def blog_index_fallback():
    """Give crawlers readable article links before the React app starts."""
    from apps.blog.models import BlogPost

    posts = BlogPost.objects.filter(status=BlogPost.Status.PUBLISHED).order_by("-published_at", "-created_at")[:30]
    items = []
    for post in posts:
        title = escape(post.title)
        excerpt = escape(post.excerpt)
        slug = escape(post.slug, quote=True)
        items.append(f'<article><h2><a href="/blog/{slug}/">{title}</a></h2><p>{escape(post.get_category_display())}</p><p>{excerpt}</p></article>')
    return ('<main aria-label="Property insights and guides"><h1>Property insights &amp; guides</h1>'
            '<p>Practical advice for buying, selling, investing in and enjoying property in Kenya.</p>'
            f'{"".join(items)}</main>')


def blog_detail_fallback(post):
    """Render the published article text into the initial HTML response for search engines."""
    title = escape(post.title)
    excerpt = escape(post.excerpt)
    paragraphs = "".join(f"<p>{escape(part.strip()).replace(chr(10), '<br>')}</p>" for part in post.body.split("\n\n") if part.strip())
    cover = ""
    if post.cover_image:
        cover = f'<img src="{escape(post.cover_image.url, quote=True)}" alt="{escape(post.cover_image_alt or post.title, quote=True)}">'
    return f'<main><article><p>{escape(post.get_category_display())}</p><h1>{title}</h1><p>{excerpt}</p>{cover}{paragraphs}</article></main>'


def frontend_index(request):
    """Serve the built React application for BrowserRouter deep links."""
    index_path = settings.FRONTEND_DIST_DIR / "index.html"
    if not index_path.is_file():
        raise Http404("The frontend has not been built for this deployment.")
    html = index_path.read_text(encoding="utf-8")
    path = request.path_info.rstrip("/") or "/"
    blog_match = re.fullmatch(r"/blog/([^/]+)", path)
    preview_image_url = request.build_absolute_uri("/static/og-image.jpg")
    html = html.replace(
        'property="og:image" content="/static/og-image.jpg"',
        f'property="og:image" content="{preview_image_url}"',
    )
    property_match = re.fullmatch(r"/properties/([^/]+)", path)
    page_metadata = {
        "/": ("NduKaWa Properties | Premium Real Estate", "Discover premium homes and property opportunities with NduKaWa Properties. Explore listings and arrange a viewing with our Nairobi team."),
        "/properties": ("Properties for Sale | NduKaWa Properties", "Browse homes and property opportunities across Nairobi. Explore listings by location, property type, and price."),
        "/about": ("About NduKaWa Properties | Our Team and Experience", "Meet the people and learn about the experience behind NduKaWa Properties."),
        "/faqs": ("Property FAQs | NduKaWa Properties", "Find answers about buying property, viewings, and working with NduKaWa Properties."),
        "/contact": ("Contact NduKaWa Properties | Nairobi", "Contact the NduKaWa Properties team for help with a property or viewing."),
        "/inquiry": ("Property Inquiry | NduKaWa Properties", "Send a property inquiry to the NduKaWa Properties team."),
        "/book-site-visit": ("Book a Property Viewing | NduKaWa Properties", "Choose an available property viewing time with NduKaWa Properties."),
        "/privacy": ("Privacy Policy | NduKaWa Properties", "Read the NduKaWa Properties privacy policy."),
        "/terms": ("Terms and Conditions | NduKaWa Properties", "Read the NduKaWa Properties website terms and conditions."),
        "/blog": ("Property Insights & Guides | NduKaWa Properties", "Practical real estate guides, property market insights, and advice for buyers and homeowners in Kenya."),
    }
    title, description = page_metadata.get(path, page_metadata["/"])
    property_obj = None
    blog_post = None
    if property_match:
        from apps.properties.models import Property

        property_obj = Property.objects.filter(
            slug=property_match.group(1),
            publication_status="published",
        ).select_related("location", "property_type", "status").prefetch_related("images").first()
        if property_obj:
            title = f"{property_obj.title} | NduKaWa Properties"
            description = (property_obj.short_description or property_obj.description)[:155]
            image = property_obj.images.filter(is_active=True).order_by("display_order").first()
            image_url = request.build_absolute_uri(image.image.url) if image else preview_image_url
        else:
            description = page_metadata.get(path, page_metadata["/"])[1]
    if blog_match:
        from apps.blog.models import BlogPost

        blog_post = BlogPost.objects.filter(slug=blog_match.group(1), status=BlogPost.Status.PUBLISHED).first()
        if blog_post:
            title = blog_post.seo_title or f"{blog_post.title} | NduKaWa Properties"
            description = blog_post.seo_description or blog_post.excerpt

    html = re.sub(r'<title>.*?</title>', lambda _: f'<title>{escape(title)}</title>', html, count=1, flags=re.S)
    values = (("description", description, "name"), ("og:title", title, "property"), ("og:description", description, "property"))
    for key, value, attr in values:
        html = re.sub(
            rf'<meta\s+{attr}="{re.escape(key)}"\s+content="[^"]*"\s*/?>',
            lambda _: f'<meta {attr}="{key}" content="{escape(value, quote=True)}" />', html, count=1,
        )
    image = property_obj.images.filter(is_active=True).order_by("display_order").first() if property_obj else None
    image_url = request.build_absolute_uri(image.image.url) if image else (
        request.build_absolute_uri(blog_post.cover_image.url) if blog_post and blog_post.cover_image else preview_image_url
    )
    canonical_url = request.build_absolute_uri(path.rstrip("/") + "/" if path != "/" else "/")
    for key, value, attr in (("og:image", image_url, "property"), ("og:image:alt", f"{property_obj.title} property listing" if property_obj else (blog_post.cover_image_alt or blog_post.title if blog_post else "A featured home from NduKaWa Properties"), "property"), ("og:type", "product" if property_obj else ("article" if blog_post else "website"), "property"), ("og:url", canonical_url, "property"), ("twitter:title", title, "name"), ("twitter:description", description, "name"), ("twitter:image", image_url, "name")):
        html = re.sub(
            rf'<meta\s+{attr}="{re.escape(key)}"\s+content="[^"]*"\s*/?>',
            lambda _: f'<meta {attr}="{key}" content="{escape(value, quote=True)}" />', html, count=1,
        )
    if path not in {"/manage", "/manage/login"} and not path.startswith("/manage/") and not path.startswith("/activate/"):
        html = html.replace("</head>", f'<link rel="canonical" href="{escape(canonical_url, quote=True)}" />\n</head>')
    try:
        from apps.contacts.models import ContactSettings
        company = ContactSettings.objects.first()
        if company:
            structured = {"@context": "https://schema.org", "@type": "RealEstateAgent", "name": company.name, "url": request.build_absolute_uri("/"), "email": company.email, "telephone": company.phone}
            if company.address:
                structured["address"] = {"@type": "PostalAddress", "streetAddress": company.address, "addressCountry": "KE"}
            schema_tag = '<script type="application/ld+json">' + json.dumps(structured).replace("</", "<\\/") + "</script>"
            html = html.replace("</head>", f"{schema_tag}\n</head>")
    except Exception:
        pass

    known_paths = {
        "/", "/properties", "/about", "/faqs", "/inquiry", "/blog",
        "/book-site-visit", "/contact", "/privacy", "/terms",
        "/manage", "/manage/login", "/manage/activate",
        "/manage/company-settings", "/manage/hero", "/manage/properties",
        "/manage/content", "/manage/employees", "/manage/my-account",
        "/manage/accounts", "/manage/forgot-password",
        "/manage/site-visits",
        "/manage/visitor-questions",
        "/manage/blog",
    }
    is_known_path = path in known_paths or bool(re.fullmatch(r"/activate/[^/]+", path)) or bool(re.fullmatch(r"/manage/reset-password/[^/]+", path))

    if not is_known_path:
        if property_match:
            is_known_path = bool(property_obj)
        elif blog_match:
            is_known_path = bool(blog_post)

    if path == "/properties":
        html = html.replace(
            '<div id="root"></div>',
            f'<div id="root">{properties_page_fallback()}</div>',
            1,
        )
    elif path == "/blog":
        html = html.replace('<div id="root"></div>', f'<div id="root">{blog_index_fallback()}</div>', 1)
    elif blog_post:
        html = html.replace('<div id="root"></div>', f'<div id="root">{blog_detail_fallback(blog_post)}</div>', 1)

    if path.startswith(("/manage", "/activate/")) or not is_known_path:
        html = html.replace("</head>", '<meta name="robots" content="noindex, nofollow" />\n</head>', 1)

    response = HttpResponse(html, content_type="text/html; charset=utf-8")
    if not is_known_path:
        response.status_code = 404
    return response


def sitemap_xml(request):
    from django.utils.xmlutils import SimplerXMLGenerator
    from apps.properties.models import Property
    from apps.blog.models import BlogPost

    urls = [
        "/",
        "/properties/",
        "/blog/",
        "/about/",
        "/faqs/",
        "/contact/",
        "/inquiry/",
        "/book-site-visit/",
        "/privacy/",
        "/terms/",
    ]
    urls.extend(
        f"/properties/{slug}/"
        for slug in Property.objects.filter(
            publication_status="published",
        ).values_list("slug", flat=True)
    )
    urls.extend(
        f"/blog/{slug}/"
        for slug in BlogPost.objects.filter(status=BlogPost.Status.PUBLISHED).values_list("slug", flat=True)
    )
    response = HttpResponse(content_type="application/xml; charset=utf-8")
    xml = SimplerXMLGenerator(response, "utf-8")
    xml.startDocument()
    xml.startElement("urlset", {"xmlns": "http://www.sitemaps.org/schemas/sitemap/0.9"})
    for path in urls:
        xml.startElement("url", {})
        xml.startElement("loc", {})
        xml.characters(request.build_absolute_uri(path))
        xml.endElement("loc")
        xml.startElement("lastmod", {})
        xml.characters(timezone.now().date().isoformat())
        xml.endElement("lastmod")
        xml.endElement("url")
    xml.endElement("urlset")
    return response


def persistent_media_file(request, path):
    """Stream uploaded media from the Render disk without allowing path traversal."""
    media_root = Path(settings.MEDIA_ROOT).resolve()
    media_path = (media_root / path).resolve()
    try:
        media_path.relative_to(media_root)
    except ValueError as exc:
        raise Http404("Media file not found.") from exc

    if not media_path.is_file():
        raise Http404("Media file not found.")

    content_type, _ = mimetypes.guess_type(media_path.name)
    if media_path.suffix.lower() == ".jfif":
        content_type = "image/jpeg"
    if not content_type or not content_type.startswith("image/"):
        raise Http404("Media file not found.")

    response = FileResponse(
        media_path.open("rb"),
        content_type=content_type,
    )
    response["Cache-Control"] = "public, max-age=86400"
    response["X-Content-Type-Options"] = "nosniff"
    return response
