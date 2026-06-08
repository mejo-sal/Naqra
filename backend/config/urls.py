from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/hr/', include('apps.hr.urls')),
    path('api/recruitment/', include('apps.hr.recruitment_urls')),
    path('api/finance/', include('apps.finance.urls')),
    path('api/inventory/', include('apps.inventory.urls')),
    path('api/manager/', include('apps.manager.urls')),
    path('api/ai/', include('apps.ai.urls')),
    path('api/core/', include('apps.core.urls')),
]
