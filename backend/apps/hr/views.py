from rest_framework import viewsets, status, views
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta

from .models import Employee, Attendance, LeaveRequest, ActivityLog, JobPosting, JobApplication
from .serializers import (
    EmployeeSerializer, AttendanceSerializer, LeaveRequestSerializer,
    ActivityLogSerializer, JobPostingSerializer, JobApplicationSerializer
)

class DashboardStatsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        today = timezone.now().date()
        first_day_of_month = today.replace(day=1)
        
        total_employees = Employee.objects.filter(company=company, status='active').count()
        
        # Calculate attendance rate for today
        present_count = Attendance.objects.filter(company=company, date=today, status='present').count()
        attendance_rate = f"{round((present_count / total_employees * 100) if total_employees else 0, 1)}%"
        
        on_leave = Employee.objects.filter(company=company, status='onleave').count()
        new_hires = Employee.objects.filter(company=company, join_date__gte=first_day_of_month).count()
        
        return Response({
            'totalEmployees': total_employees,
            'attendanceRate': attendance_rate,
            'onLeave': on_leave,
            'newHiresThisMonth': new_hires
        })

class RecentActivitiesView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        activities = ActivityLog.objects.filter(company=request.user.company)[:10]
        serializer = ActivityLogSerializer(activities, many=True)
        return Response(serializer.data)

class PendingActionsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        pending_leaves = LeaveRequest.objects.filter(company=company, status='pending').count()
        pending_apps = JobApplication.objects.filter(company=company, status='pending').count()
        
        return Response({
            'pendingLeaves': pending_leaves,
            'pendingApplications': pending_apps,
            'pendingReviews': 0  # Placeholder for performance reviews if added later
        })

class WeeklyAttendanceView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Placeholder for real data
        return Response([
            {'day': 'Mon', 'present': 135, 'absent': 7},
            {'day': 'Tue', 'present': 138, 'absent': 4},
            {'day': 'Wed', 'present': 140, 'absent': 2},
            {'day': 'Thu', 'present': 136, 'absent': 6},
            {'day': 'Fri', 'present': 139, 'absent': 3},
        ])

class EmployeeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = EmployeeSerializer

    def get_queryset(self):
        return Employee.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class AttendanceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = AttendanceSerializer

    def get_queryset(self):
        return Attendance.objects.filter(company=self.request.user.company)

    @action(detail=False, methods=['post'])
    def bulk(self, request):
        # Implementation for bulk attendance
        pass

class LeaveRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = LeaveRequestSerializer

    def get_queryset(self):
        return LeaveRequest.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        leave = self.get_object()
        leave.status = 'approved'
        leave.approved_by = request.user
        leave.save()
        return Response({'status': 'approved'})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        leave = self.get_object()
        leave.status = 'rejected'
        leave.approved_by = request.user
        leave.save()
        return Response({'status': 'rejected'})

class JobPostingViewSet(viewsets.ModelViewSet):
    serializer_class = JobPostingSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        if self.request.user.is_authenticated:
            return JobPosting.objects.filter(company=self.request.user.company)
        # For public API, maybe return all or based on query params
        return JobPosting.objects.filter(status='Open')

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class JobApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = JobApplicationSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        if self.request.user.is_authenticated:
            return JobApplication.objects.filter(company=self.request.user.company)
        return JobApplication.objects.none()

    @action(detail=True, methods=['patch'])
    def status(self, request, pk=None):
        app = self.get_object()
        app.status = request.data.get('status', app.status)
        app.save()
        return Response({'status': app.status})

class RecruitmentStatsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        open_positions = JobPosting.objects.filter(company=company, status='Open').count()
        total_applicants = JobApplication.objects.filter(company=company).count()
        interviews = JobApplication.objects.filter(company=company, status='interview').count()
        offers = JobApplication.objects.filter(company=company, status='hired').count()
        
        return Response({
            'openPositions': open_positions,
            'totalApplicants': total_applicants,
            'interviewsScheduled': interviews,
            'offersExtended': offers
        })
