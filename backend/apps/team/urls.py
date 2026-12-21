from django.urls import path

from .views import (
    TeamMemberListAPIView,
    TeamMemberDetailAPIView,
    TeamMemberManagementListAPIView,
    TeamMemberManagementDetailAPIView,
    TeamPositionManagementAPIView,
)

urlpatterns = [
    path("positions/", TeamPositionManagementAPIView.as_view()),
    path("manage/", TeamMemberManagementListAPIView.as_view()),
    path("manage/<int:pk>/", TeamMemberManagementDetailAPIView.as_view()),
    path(
        "",
        TeamMemberListAPIView.as_view(),
    ),

    path(
        "<int:pk>/",
        TeamMemberDetailAPIView.as_view(),
    ),
]
