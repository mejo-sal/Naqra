from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DashboardStatsView, MonthlyStatsView, CashFlowView, TransactionsDashboardView,
    AccountViewSet, InvoiceViewSet, PaymentViewSet,
    ReportProfitLossView, ReportBalanceSheetView, ReportCashFlowView
)

router = DefaultRouter()
router.register(r'accounts', AccountViewSet, basename='account')
router.register(r'invoices', InvoiceViewSet, basename='invoice')
router.register(r'payments', PaymentViewSet, basename='payment')

urlpatterns = [
    path('dashboard/stats/', DashboardStatsView.as_view(), name='finance-dashboard-stats'),
    path('dashboard/monthly/', MonthlyStatsView.as_view(), name='finance-dashboard-monthly'),
    path('dashboard/cash-flow/', CashFlowView.as_view(), name='finance-dashboard-cash-flow'),
    path('dashboard/transactions/', TransactionsDashboardView.as_view(), name='finance-dashboard-transactions'),
    
    path('reports/profit-loss/', ReportProfitLossView.as_view(), name='finance-report-pl'),
    path('reports/balance-sheet/', ReportBalanceSheetView.as_view(), name='finance-report-bs'),
    path('reports/cash-flow/', ReportCashFlowView.as_view(), name='finance-report-cf'),
    
    path('', include(router.urls)),
]
