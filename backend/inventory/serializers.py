from rest_framework import serializers
from .models import Product, StockTransaction, DailyExpense


class ProductSerializer(serializers.ModelSerializer):
    current_stock = serializers.ReadOnlyField()
    total_purchase_value = serializers.ReadOnlyField()
    total_sales_value = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'purchase_price', 'selling_price',
            'current_stock', 'total_purchase_value', 'total_sales_value',
            'created_at', 'updated_at'
        ]


class StockTransactionSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = StockTransaction
        fields = [
            'id', 'product', 'product_name', 'transaction_type', 'quantity',
            'unit_price', 'customer_name', 'date', 'notes', 'created_at'
        ]


class DailyExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyExpense
        fields = ['id', 'description', 'amount', 'date', 'created_at']


class ProductDetailSerializer(ProductSerializer):
    transactions = StockTransactionSerializer(source='stocktransactions', many=True, read_only=True)

    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ['transactions'] 