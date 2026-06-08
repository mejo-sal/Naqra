from rest_framework import serializers
from .models import Employee, Attendance, LeaveRequest, ActivityLog, JobPosting, JobApplication

class EmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = '__all__'
        read_only_fields = ['id', 'initials', 'created_at', 'updated_at']

class AttendanceSerializer(serializers.ModelSerializer):
    employeeName = serializers.CharField(source='employee.full_name', read_only=True)
    department = serializers.CharField(source='employee.department', read_only=True)

    class Meta:
        model = Attendance
        fields = ['id', 'employee', 'employeeName', 'department', 'date', 'status', 'check_in', 'check_out', 'hours_worked', 'company']

class LeaveRequestSerializer(serializers.ModelSerializer):
    employeeName = serializers.CharField(source='employee.full_name', read_only=True)
    department = serializers.CharField(source='employee.department', read_only=True)

    class Meta:
        model = LeaveRequest
        fields = ['id', 'employee', 'employeeName', 'department', 'leave_type', 'from_date', 'to_date', 'days', 'reason', 'status', 'approved_by', 'company', 'created_at']
        read_only_fields = ['id', 'created_at']

class ActivityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityLog
        fields = '__all__'

class JobPostingSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobPosting
        fields = '__all__'

class JobApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source='job_posting.title', read_only=True)

    class Meta:
        model = JobApplication
        fields = '__all__'
