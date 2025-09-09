from django.db import models
from django.db.models import F
from django.utils import timezone
from decimal import Decimal


class Product(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2)
    selling_price = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    @property
    def current_stock(self):
        """Calculate current stock based on transactions"""
        purchases = self.stocktransactions.filter(transaction_type='purchase').aggregate(
            total=models.Sum('quantity')
        )['total'] or 0
        
        sales = self.stocktransactions.filter(transaction_type='sale').aggregate(
            total=models.Sum('quantity')
        )['total'] or 0
        
        stock = purchases - sales
        return max(0, stock)  # Ensure stock never goes below 0

    @property
    def total_purchase_value(self):
        """Calculate total value of purchases"""
        purchases = self.stocktransactions.filter(transaction_type='purchase').aggregate(
            total=models.Sum(F('quantity') * F('unit_price'))
        )['total'] or Decimal('0.00')
        return purchases

    @property
    def total_sales_value(self):
        """Calculate total value of sales"""
        sales = self.stocktransactions.filter(transaction_type='sale').aggregate(
            total=models.Sum(F('quantity') * F('unit_price'))
        )['total'] or Decimal('0.00')
        return sales


class StockTransaction(models.Model):
    TRANSACTION_TYPES = [
        ('purchase', 'Purchase'),
        ('sale', 'Sale'),
    ]
    
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='stocktransactions')
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPES)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    customer_name = models.CharField(max_length=200, blank=True, null=True)
    date = models.DateTimeField(default=timezone.now)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.transaction_type.title()} - {self.product.name} ({self.quantity})"

    def clean(self):
        """Validate that sale transactions don't exceed available stock"""
        from django.core.exceptions import ValidationError
        
        if self.transaction_type == 'sale':
            # Calculate current stock excluding this transaction
            current_stock = self.product.current_stock
            
            # If this is an update, add back the old quantity
            if self.pk:
                old_transaction = StockTransaction.objects.get(pk=self.pk)
                if old_transaction.transaction_type == 'sale':
                    current_stock += old_transaction.quantity
            
            if self.quantity > current_stock:
                raise ValidationError(
                    f'Cannot sell {self.quantity} units. Only {current_stock} units available in stock.'
                )

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    class Meta:
        ordering = ['-date']


class DailyExpense(models.Model):
    description = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.description} - ${self.amount} ({self.date})"

    class Meta:
        ordering = ['-date']
