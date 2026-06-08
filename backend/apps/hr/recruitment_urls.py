from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    JobPostingViewSet, JobApplicationViewSet, RecruitmentStatsView
)

router = DefaultRouter()
router.register(r'jobs', JobPostingViewSet, basename='job')
router.register(r'applicants', JobApplicationViewSet, basename='applicant')

urlpatterns = [
    path('stats/', RecruitmentStatsView.as_view(), name='recruitment-stats'),
    path('apply/', JobApplicationViewSet.as_view({'post': 'create'}), name='recruitment-apply'),
    path('', include(router.urls)),
]
