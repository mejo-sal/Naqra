from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DashboardStatsView, DashboardTurnoverView, DashboardByCategoryView,
    WarehouseViewSet, ProductViewSet, StockMovementViewSet, PurchaseOrderViewSet
)

router = DefaultRouter()
router.register(r'warehouses', WarehouseViewSet, basename='warehouse')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'stock-movements', StockMovementViewSet, basename='stock-movement')
router.register(r'purchase-orders', PurchaseOrderViewSet, basename='purchase-order')

urlpatterns = [
    path('dashboard/stats/', DashboardStatsView.as_view(), name='inventory-dashboard-stats'),
    path('dashboard/turnover/', DashboardTurnoverView.as_view(), name='inventory-dashboard-turnover'),
    path('dashboard/by-category/', DashboardByCategoryView.as_view(), name='inventory-dashboard-by-category'),
    
    path('', include(router.urls)),
]
