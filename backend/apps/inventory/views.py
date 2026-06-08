from rest_framework import viewsets, status, views
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, F
from django.utils import timezone
from django.db import transaction

from .models import Warehouse, Product, StockMovement, PurchaseOrder
from .serializers import WarehouseSerializer, ProductSerializer, StockMovementSerializer, PurchaseOrderSerializer

class DashboardStatsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        
        products = Product.objects.filter(company=company)
        total_items = products.aggregate(Sum('stock_quantity'))['stock_quantity__sum'] or 0
        total_value = sum(p.stock_quantity * p.price for p in products)
        
        low_stock = 0
        out_of_stock = 0
        for p in products:
            if p.stock_quantity == 0:
                out_of_stock += 1
            elif p.stock_quantity <= p.min_stock_alert:
                low_stock += 1

        return Response({
            'totalItems': total_items,
            'totalValue': float(total_value),
            'lowStock': low_stock,
            'outOfStock': out_of_stock
        })

class DashboardTurnoverView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Placeholder for turnover chart
        return Response([
            {'month': 'Jan', 'rate': 4.5},
            {'month': 'Feb', 'rate': 5.2},
            {'month': 'Mar', 'rate': 4.8},
            {'month': 'Apr', 'rate': 6.1},
            {'month': 'May', 'rate': 5.9},
            {'month': 'Jun', 'rate': 6.7},
        ])

class DashboardByCategoryView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Placeholder for pie chart
        return Response([
            {'name': 'Electronics', 'value': 45},
            {'name': 'Furniture', 'value': 30},
            {'name': 'Office Supplies', 'value': 15},
            {'name': 'Accessories', 'value': 10},
        ])

class WarehouseViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = WarehouseSerializer

    def get_queryset(self):
        return Warehouse.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class ProductViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ProductSerializer

    def get_queryset(self):
        return Product.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class StockMovementViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = StockMovementSerializer

    def get_queryset(self):
        return StockMovement.objects.filter(company=self.request.user.company)

    @transaction.atomic
    def perform_create(self, serializer):
        movement = serializer.save(
            company=self.request.user.company,
            performed_by=self.request.user
        )
        
        # Update product stock atomically
        product = movement.product
        if movement.movement_type == 'in':
            product.stock_quantity += movement.quantity
        elif movement.movement_type == 'out':
            product.stock_quantity -= movement.quantity
        elif movement.movement_type == 'transfer':
            # Transfer doesn't change total stock, but we could track per-warehouse stock if needed
            pass
        elif movement.movement_type == 'adjustment':
            # Assuming adjustment replaces stock
            product.stock_quantity = movement.quantity
            
        product.save()

class PurchaseOrderViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = PurchaseOrderSerializer

    def get_queryset(self):
        return PurchaseOrder.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        serializer.save(
            company=self.request.user.company,
            created_by=self.request.user
        )

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        po = self.get_object()
        po.status = 'approved'
        po.save()

        # Cross-module automation: Create a purchase invoice in finance
        from apps.finance.models import Invoice
        try:
            Invoice.objects.create(
                id=f"INV-PO-{po.id}",
                invoice_type='purchase',
                client=po.supplier,
                amount=po.total_amount,
                due_date=po.expected_date or timezone.now().date(),
                status='Draft',
                company=po.company,
                notes=f"Auto-generated from approved PO {po.id}"
            )
        except Exception as e:
            # Optionally log the error, but we don't want to fail the PO approval
            print(f"Failed to auto-generate invoice: {e}")

        return Response({'status': 'approved'})

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def receive(self, request, pk=None):
        po = self.get_object()
        if po.status == 'received':
            return Response({'error': 'Already received'}, status=status.HTTP_400_BAD_REQUEST)
            
        po.status = 'received'
        po.received_date = timezone.now().date()
        po.save()

        # Create stock movements for all items
        for item in po.items.all():
            if item.product:
                StockMovement.objects.create(
                    movement_type='in',
                    product=item.product,
                    quantity=item.quantity,
                    reason='Purchase Order',
                    reference=po.id,
                    performed_by=request.user,
                    company=po.company
                )
                item.product.stock_quantity += item.quantity
                item.product.save()

        return Response({'status': 'received'})

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        po = self.get_object()
        po.status = 'cancelled'
        po.save()
        return Response({'status': 'cancelled'})
