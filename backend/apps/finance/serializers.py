from rest_framework import serializers
from .models import Account, Invoice, InvoiceLineItem, Payment, Transaction

class AccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = '__all__'

class InvoiceLineItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvoiceLineItem
        fields = ['desc', 'qty', 'rate', 'amount']

class InvoiceSerializer(serializers.ModelSerializer):
    lineItems = InvoiceLineItemSerializer(many=True)
    type = serializers.CharField(source='invoice_type', read_only=True) # Map to frontend "type"
    items = serializers.SerializerMethodField()

    class Meta:
        model = Invoice
        fields = ['id', 'type', 'invoice_type', 'client', 'email', 'amount', 'tax', 'discount', 'notes', 'payment_terms', 'date', 'due_date', 'status', 'company', 'lineItems', 'items']
        read_only_fields = ['date', 'company']

    def get_items(self, obj):
        return obj.lineItems.count()

    def create(self, validated_data):
        line_items_data = validated_data.pop('lineItems', [])
        invoice = Invoice.objects.create(**validated_data)
        for item_data in line_items_data:
            InvoiceLineItem.objects.create(invoice=invoice, **item_data)
        return invoice

    def update(self, instance, validated_data):
        line_items_data = validated_data.pop('lineItems', None)
        
        # Update invoice fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update line items if provided
        if line_items_data is not None:
            instance.lineItems.all().delete()
            for item_data in line_items_data:
                InvoiceLineItem.objects.create(invoice=instance, **item_data)
                
        return instance

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'
