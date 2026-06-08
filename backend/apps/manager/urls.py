from django.urls import path
from .views import (
    ManagerDashboardStatsView, RevenueExpensesView, InventoryStatusView,
    AnalyticsFinancialView, AnalyticsPerformanceView, AnalyticsEmployeesView, AnalyticsSalesView
)

urlpatterns = [
    path('dashboard/stats/', ManagerDashboardStatsView.as_view(), name='manager-dashboard-stats'),
    path('dashboard/revenue-expenses/', RevenueExpensesView.as_view(), name='manager-dashboard-revenue-expenses'),
    path('dashboard/inventory-status/', InventoryStatusView.as_view(), name='manager-dashboard-inventory-status'),
    
    path('analytics/financial/', AnalyticsFinancialView.as_view(), name='manager-analytics-financial'),
    path('analytics/performance/', AnalyticsPerformanceView.as_view(), name='manager-analytics-performance'),
    path('analytics/employees/', AnalyticsEmployeesView.as_view(), name='manager-analytics-employees'),
    path('analytics/sales/', AnalyticsSalesView.as_view(), name='manager-analytics-sales'),
]
