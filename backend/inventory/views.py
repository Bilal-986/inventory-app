from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum, Q, F
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Product, StockTransaction, DailyExpense
from .serializers import (
    ProductSerializer, ProductDetailSerializer, StockTransactionSerializer,
    DailyExpenseSerializer
)


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductSerializer

    @action(detail=False, methods=['get'])
    def stock_summary(self, request):
        """Get current stock levels for all products"""
        products = self.get_queryset()
        stock_data = []
        
        for product in products:
            stock_data.append({
                'id': product.id,
                'name': product.name,
                'current_stock': product.current_stock,
                'purchase_price': product.purchase_price,
                'selling_price': product.selling_price,
                'total_value': product.current_stock * product.purchase_price
            })
        
        return Response(stock_data)


from django.core.exceptions import ValidationError

class StockTransactionViewSet(viewsets.ModelViewSet):
    queryset = StockTransaction.objects.all()
    serializer_class = StockTransactionSerializer

    def create(self, request, *args, **kwargs):
        try:
            return super().create(request, *args, **kwargs)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    def update(self, request, *args, **kwargs):
        try:
            return super().update(request, *args, **kwargs)
        except ValidationError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

    def get_queryset(self):
        queryset = StockTransaction.objects.all()
        product_id = self.request.query_params.get('product', None)
        transaction_type = self.request.query_params.get('type', None)
        date_from = self.request.query_params.get('date_from', None)
        date_to = self.request.query_params.get('date_to', None)

        if product_id:
            queryset = queryset.filter(product_id=product_id)
        if transaction_type:
            queryset = queryset.filter(transaction_type=transaction_type)
        if date_from:
            queryset = queryset.filter(date__date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__date__lte=date_to)

        return queryset

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get transaction summary for a date range"""
        date_from = request.query_params.get('date_from', None)
        date_to = request.query_params.get('date_to', None)
        
        queryset = self.get_queryset()
        
        if date_from:
            queryset = queryset.filter(date__date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__date__lte=date_to)

        purchases = queryset.filter(transaction_type='purchase').aggregate(
            total_quantity=Sum('quantity'),
            total_value=Sum(F('quantity') * F('unit_price'))
        )
        
        sales = queryset.filter(transaction_type='sale').aggregate(
            total_quantity=Sum('quantity'),
            total_value=Sum(F('quantity') * F('unit_price'))
        )

        return Response({
            'purchases': {
                'total_quantity': purchases['total_quantity'] or 0,
                'total_value': purchases['total_value'] or 0
            },
            'sales': {
                'total_quantity': sales['total_quantity'] or 0,
                'total_value': sales['total_value'] or 0
            }
        })


class DailyExpenseViewSet(viewsets.ModelViewSet):
    queryset = DailyExpense.objects.all()
    serializer_class = DailyExpenseSerializer

    def get_queryset(self):
        queryset = DailyExpense.objects.all()
        date_from = self.request.query_params.get('date_from', None)
        date_to = self.request.query_params.get('date_to', None)

        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)

        return queryset

    @action(detail=False, methods=['get'])
    def daily_totals(self, request):
        """Get daily expense totals"""
        date_from = request.query_params.get('date_from', None)
        date_to = request.query_params.get('date_to', None)
        
        queryset = self.get_queryset()
        
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)

        daily_totals = queryset.values('date').annotate(
            total_amount=Sum('amount')
        ).order_by('date')

        return Response(daily_totals)


class ReportViewSet(viewsets.ViewSet):
    @action(detail=False, methods=['get'])
    def daily(self, request):
        """Get daily report"""
        date = request.query_params.get('date', timezone.now().date())
        if isinstance(date, str):
            date = datetime.strptime(date, '%Y-%m-%d').date()

        # Get transactions for the day
        transactions = StockTransaction.objects.filter(date__date=date)
        purchases = transactions.filter(transaction_type='purchase').aggregate(
            total_quantity=Sum('quantity'),
            total_value=Sum(F('quantity') * F('unit_price'))
        )
        sales = transactions.filter(transaction_type='sale').aggregate(
            total_quantity=Sum('quantity'),
            total_value=Sum(F('quantity') * F('unit_price'))
        )

        # Get expenses for the day
        expenses = DailyExpense.objects.filter(date=date).aggregate(
            total_amount=Sum('amount')
        )

        # Get current stock levels
        products = Product.objects.all()
        stock_summary = []
        for product in products:
            stock_summary.append({
                'id': product.id,
                'name': product.name,
                'current_stock': product.current_stock,
                'value': product.current_stock * product.purchase_price
            })

        return Response({
            'date': date,
            'transactions': {
                'purchases': {
                    'total_quantity': purchases['total_quantity'] or 0,
                    'total_value': purchases['total_value'] or 0
                },
                'sales': {
                    'total_quantity': sales['total_quantity'] or 0,
                    'total_value': sales['total_value'] or 0
                }
            },
            'expenses': {
                'total_amount': expenses['total_amount'] or 0
            },
            'stock_summary': stock_summary
        })

    @action(detail=False, methods=['get'])
    def weekly(self, request):
        """Get weekly report"""
        end_date = request.query_params.get('end_date', timezone.now().date())
        if isinstance(end_date, str):
            end_date = datetime.strptime(end_date, '%Y-%m-%d').date()
        
        start_date = end_date - timedelta(days=6)

        # Get transactions for the week
        transactions = StockTransaction.objects.filter(
            date__date__range=[start_date, end_date]
        )
        purchases = transactions.filter(transaction_type='purchase').aggregate(
            total_quantity=Sum('quantity'),
            total_value=Sum(F('quantity') * F('unit_price'))
        )
        sales = transactions.filter(transaction_type='sale').aggregate(
            total_quantity=Sum('quantity'),
            total_value=Sum(F('quantity') * F('unit_price'))
        )

        # Get expenses for the week
        expenses = DailyExpense.objects.filter(
            date__range=[start_date, end_date]
        ).aggregate(
            total_amount=Sum('amount')
        )

        # Get daily breakdown
        daily_breakdown = []
        for i in range(7):
            current_date = start_date + timedelta(days=i)
            daily_transactions = transactions.filter(date__date=current_date)
            daily_purchases = daily_transactions.filter(transaction_type='purchase').aggregate(
                total_value=Sum(F('quantity') * F('unit_price'))
            )
            daily_sales = daily_transactions.filter(transaction_type='sale').aggregate(
                total_value=Sum(F('quantity') * F('unit_price'))
            )
            daily_expenses = DailyExpense.objects.filter(date=current_date).aggregate(
                total_amount=Sum('amount')
            )
            
            daily_breakdown.append({
                'date': current_date,
                'purchases': daily_purchases['total_value'] or 0,
                'sales': daily_sales['total_value'] or 0,
                'expenses': daily_expenses['total_amount'] or 0
            })

        return Response({
            'period': {
                'start_date': start_date,
                'end_date': end_date
            },
            'summary': {
                'purchases': {
                    'total_quantity': purchases['total_quantity'] or 0,
                    'total_value': purchases['total_value'] or 0
                },
                'sales': {
                    'total_quantity': sales['total_quantity'] or 0,
                    'total_value': sales['total_value'] or 0
                },
                'expenses': {
                    'total_amount': expenses['total_amount'] or 0
                }
            },
            'daily_breakdown': daily_breakdown
        })
