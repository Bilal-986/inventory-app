from django.contrib import admin
from .models import Product, StockTransaction, DailyExpense


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'purchase_price', 'selling_price', 'current_stock', 'created_at']
    list_filter = ['created_at']
    search_fields = ['name', 'description']
    readonly_fields = ['current_stock', 'total_purchase_value', 'total_sales_value']


@admin.register(StockTransaction)
class StockTransactionAdmin(admin.ModelAdmin):
    list_display = ['product', 'transaction_type', 'quantity', 'unit_price', 'date']
    list_filter = ['transaction_type', 'date', 'product']
    search_fields = ['product__name', 'notes']
    date_hierarchy = 'date'


@admin.register(DailyExpense)
class DailyExpenseAdmin(admin.ModelAdmin):
    list_display = ['description', 'amount', 'date']
    list_filter = ['date']
    search_fields = ['description']
    date_hierarchy = 'date'
