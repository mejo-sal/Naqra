from rest_framework import views
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum

from apps.finance.models import Invoice, Transaction
from apps.hr.models import Employee
from apps.inventory.models import Product

class ManagerDashboardStatsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        
        revenue = Invoice.objects.filter(company=company, invoice_type='sales', status='Paid').aggregate(Sum('amount'))['amount__sum'] or 0
        total_employees = Employee.objects.filter(company=company, status='active').count()
        
        # Placeholder for active orders (could be pending POs or pending Sales Orders)
        active_orders = 89 
        
        inventory_items = Product.objects.filter(company=company).count()
        
        return Response({
            'totalRevenue': f"${float(revenue):,.2f}",
            'totalEmployees': total_employees,
            'activeOrders': active_orders,
            'inventoryItems': inventory_items
        })

class RevenueExpensesView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response([
            {'month': 'Jan', 'revenue': 45000, 'expenses': 32000},
            {'month': 'Feb', 'revenue': 52000, 'expenses': 34000},
            {'month': 'Mar', 'revenue': 48000, 'expenses': 31000},
            {'month': 'Apr', 'revenue': 61000, 'expenses': 38000},
            {'month': 'May', 'revenue': 59000, 'expenses': 35000},
            {'month': 'Jun', 'revenue': 67000, 'expenses': 39000},
        ])

class InventoryStatusView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        products = Product.objects.filter(company=company)
        
        in_stock = 0
        low_stock = 0
        out_of_stock = 0
        
        for p in products:
            if p.stock_quantity == 0:
                out_of_stock += 1
            elif p.stock_quantity <= p.min_stock_alert:
                low_stock += 1
            else:
                in_stock += 1
                
        return Response({
            'inStock': in_stock,
            'lowStock': low_stock,
            'outOfStock': out_of_stock
        })

class AnalyticsFinancialView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'message': 'Financial Analytics placeholder'})

class AnalyticsPerformanceView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response([
            {'subject': 'Sales', 'A': 120, 'fullMark': 150},
            {'subject': 'Marketing', 'A': 98, 'fullMark': 150},
            {'subject': 'Development', 'A': 86, 'fullMark': 150},
            {'subject': 'Customer Support', 'A': 99, 'fullMark': 150},
            {'subject': 'Operations', 'A': 85, 'fullMark': 150},
            {'subject': 'HR', 'A': 65, 'fullMark': 150},
        ])

class AnalyticsEmployeesView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'message': 'Employees Analytics placeholder'})

class AnalyticsSalesView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({'message': 'Sales Analytics placeholder'})
