from rest_framework import viewsets, status, views
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum

from .models import Account, Invoice, Payment, Transaction
from .serializers import AccountSerializer, InvoiceSerializer, PaymentSerializer, TransactionSerializer

class DashboardStatsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        
        # Calculate revenue (sum of paid sales invoices)
        revenue = Invoice.objects.filter(company=company, invoice_type='sales', status='Paid').aggregate(Sum('amount'))['amount__sum'] or 0
        
        # Calculate expenses (sum of paid purchase invoices or specific expense accounts)
        expenses = Account.objects.filter(company=company, type='Expense').aggregate(Sum('balance'))['balance__sum'] or 0
        
        net_profit = revenue - expenses
        
        ar = Invoice.objects.filter(company=company, invoice_type='sales').exclude(status='Paid').aggregate(Sum('amount'))['amount__sum'] or 0
        
        pending_invoices = Invoice.objects.filter(company=company, status='Sent').count()
        overdue_invoices = Invoice.objects.filter(company=company, status='Overdue').count()

        return Response({
            'totalRevenue': float(revenue),
            'totalExpenses': float(expenses),
            'netProfit': float(net_profit),
            'accountsReceivable': float(ar),
            'pendingInvoices': pending_invoices,
            'overdueInvoices': overdue_invoices
        })

class MonthlyStatsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Placeholder for monthly chart data
        return Response([
            {'month': 'Jan', 'revenue': 45000, 'expenses': 32000, 'profit': 13000},
            {'month': 'Feb', 'revenue': 52000, 'expenses': 34000, 'profit': 18000},
            {'month': 'Mar', 'revenue': 48000, 'expenses': 31000, 'profit': 17000},
            {'month': 'Apr', 'revenue': 61000, 'expenses': 38000, 'profit': 23000},
            {'month': 'May', 'revenue': 59000, 'expenses': 35000, 'profit': 24000},
            {'month': 'Jun', 'revenue': 67000, 'expenses': 39000, 'profit': 28000},
        ])

class CashFlowView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Placeholder for cash flow chart
        return Response([
            {'month': 'Jan', 'inflow': 52000, 'outflow': 41000},
            {'month': 'Feb', 'inflow': 58000, 'outflow': 45000},
            {'month': 'Mar', 'inflow': 51000, 'outflow': 39000},
            {'month': 'Apr', 'inflow': 65000, 'outflow': 48000},
            {'month': 'May', 'inflow': 62000, 'outflow': 44000},
            {'month': 'Jun', 'inflow': 71000, 'outflow': 49000},
        ])

class TransactionsDashboardView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        transactions = Transaction.objects.filter(company=company).order_by('-date')[:10]
        serializer = TransactionSerializer(transactions, many=True)
        return Response(serializer.data)

class AccountViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = AccountSerializer

    def get_queryset(self):
        return Account.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class InvoiceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = InvoiceSerializer

    def get_queryset(self):
        return Invoice.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

    @action(detail=True, methods=['get'])
    def pdf(self, request, pk=None):
        # Generate PDF placeholder
        return Response({'url': f'/media/invoices/{pk}.pdf'})

class PaymentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = PaymentSerializer

    def get_queryset(self):
        return Payment.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class ReportProfitLossView(views.APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response({'message': 'Profit/Loss report'})

class ReportBalanceSheetView(views.APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response({'message': 'Balance Sheet report'})

class ReportCashFlowView(views.APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response({'message': 'Cash Flow Statement report'})
