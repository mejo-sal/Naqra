from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DashboardStatsView, RecentActivitiesView, PendingActionsView, WeeklyAttendanceView,
    EmployeeViewSet, AttendanceViewSet, LeaveRequestViewSet,
    JobPostingViewSet, JobApplicationViewSet, RecruitmentStatsView
)

router = DefaultRouter()
router.register(r'employees', EmployeeViewSet, basename='employee')
router.register(r'attendance', AttendanceViewSet, basename='attendance')
router.register(r'leave-requests', LeaveRequestViewSet, basename='leave-request')

# Recruitment endpoints that use viewsets
recruitment_router = DefaultRouter()
recruitment_router.register(r'jobs', JobPostingViewSet, basename='job')
recruitment_router.register(r'applicants', JobApplicationViewSet, basename='applicant')

urlpatterns = [
    # HR Dashboard
    path('dashboard/stats/', DashboardStatsView.as_view(), name='hr-dashboard-stats'),
    path('dashboard/activities/', RecentActivitiesView.as_view(), name='hr-dashboard-activities'),
    path('dashboard/pending-actions/', PendingActionsView.as_view(), name='hr-dashboard-pending-actions'),
    path('dashboard/weekly-chart/', WeeklyAttendanceView.as_view(), name='hr-dashboard-weekly-chart'),
    
    # Standard HR endpoints
    path('', include(router.urls)),
]
