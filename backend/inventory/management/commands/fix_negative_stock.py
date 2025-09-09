from django.core.management.base import BaseCommand
from inventory.models import Product, StockTransaction
from django.db import transaction
from django.db import models


class Command(BaseCommand):
    help = 'Fix negative stock issues by adjusting transaction quantities'

    def handle(self, *args, **options):
        self.stdout.write('Starting stock fix process...')
        
        with transaction.atomic():
            products = Product.objects.all()
            fixed_count = 0
            
            for product in products:
                # Calculate actual stock
                purchases = product.stocktransactions.filter(transaction_type='purchase').aggregate(
                    total=models.Sum('quantity')
                )['total'] or 0
                
                sales = product.stocktransactions.filter(transaction_type='sale').aggregate(
                    total=models.Sum('quantity')
                )['total'] or 0
                
                actual_stock = purchases - sales
                
                if actual_stock < 0:
                    self.stdout.write(f'Fixing negative stock for product: {product.name} (Stock: {actual_stock})')
                    
                    # Find the most recent sale transactions and adjust them
                    recent_sales = product.stocktransactions.filter(
                        transaction_type='sale'
                    ).order_by('-date')
                    
                    remaining_to_fix = abs(actual_stock)
                    
                    for sale in recent_sales:
                        if remaining_to_fix <= 0:
                            break
                            
                        if sale.quantity > remaining_to_fix:
                            # Reduce the sale quantity
                            sale.quantity -= remaining_to_fix
                            sale.save()
                            remaining_to_fix = 0
                        else:
                            # Delete the entire sale transaction
                            sale.delete()
                            remaining_to_fix -= sale.quantity
                    
                    fixed_count += 1
            
            self.stdout.write(
                self.style.SUCCESS(f'Successfully fixed {fixed_count} products with negative stock')
            ) 