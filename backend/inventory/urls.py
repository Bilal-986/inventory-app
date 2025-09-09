from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, StockTransactionViewSet, DailyExpenseViewSet, ReportViewSet

router = DefaultRouter()
router.register(r'products', ProductViewSet)
router.register(r'transactions', StockTransactionViewSet)
router.register(r'expenses', DailyExpenseViewSet)
router.register(r'reports', ReportViewSet, basename='report')

urlpatterns = [
    path('api/', include(router.urls)),
] 