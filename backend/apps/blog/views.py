from rest_framework import generics
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAdminUser, AllowAny
from .models import BlogPost
from .serializers import BlogPostSerializer


class PublishedBlogListView(generics.ListAPIView):
    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return BlogPost.objects.filter(status=BlogPost.Status.PUBLISHED).order_by("-published_at", "-created_at")


class PublishedBlogDetailView(generics.RetrieveAPIView):
    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"
    queryset = BlogPost.objects.filter(status=BlogPost.Status.PUBLISHED)


class BlogManagementPagination(PageNumberPagination):
    page_size = 100
    max_page_size = 100


class BlogManagementListView(generics.ListCreateAPIView):
    serializer_class = BlogPostSerializer
    permission_classes = [IsAdminUser]
    queryset = BlogPost.objects.all().order_by("-updated_at")
    pagination_class = BlogManagementPagination


class BlogManagementDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BlogPostSerializer
    permission_classes = [IsAdminUser]
    queryset = BlogPost.objects.all()
