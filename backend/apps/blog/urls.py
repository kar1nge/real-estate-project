from django.urls import path
from .views import BlogManagementDetailView, BlogManagementListView, PublishedBlogDetailView, PublishedBlogListView

urlpatterns = [
    path("manage/", BlogManagementListView.as_view(), name="blog-management-list"),
    path("manage/<int:pk>/", BlogManagementDetailView.as_view(), name="blog-management-detail"),
    path("", PublishedBlogListView.as_view(), name="blog-list"),
    path("<slug:slug>/", PublishedBlogDetailView.as_view(), name="blog-detail"),
]
