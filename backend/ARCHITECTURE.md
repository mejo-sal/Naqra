# NAQRA ERP Backend Architecture Blueprint

This document details the system design, database architecture, and AI integration strategies for the NAQRA ERP backend. It serves as a developer guide for understanding how the core modules, roles, and automated workflows interact.

---

## 1. Project Folder Structure

```text
naqra_erp/
├── config/                     # Main routing & settings
│   ├── settings/...
│   └── urls.py                 # Main URL routing (/api/...)
├── apps/                       # Contains all functional ERP modules
│   ├── core/                   # Base models, permissions, exceptions
│   │   ├── models.py           # BaseModel (created_at, updated_at)
│   │   └── permissions.py      # IsAdmin, IsHR, IsSales, etc.
│   ├── users/                  # Authentication & Roles
│   │   ├── models.py           # CustomUser, Roles
│   │   └── ...
│   ├── hr/                     # Human Resources
│   │   ├── models.py           # Employee, Attendance, PerformanceReview
│   │   └── ...
│   ├── inventory/              # Stock Management
│   │   ├── models.py           # Product, StockTransaction
│   │   └── ...
│   ├── sales/                  # Sales Operations
│   │   ├── models.py           # SalesOrder, OrderItem
│   │   └── ...
│   ├── finance/                # Accounting
│   │   ├── models.py           # Invoice, Payment
│   │   └── ...
│   └── ai/                     # AI Integration Layer
│       ├── models.py           # Analysis results, embeddings
│       ├── services/           # The specialized AI logic
│       │   ├── chatbot.py      # Context-aware role-based Chatbot
│       │   ├── cv_analyzer.py
│       │   └── ...
│       └── views.py            # API endpoints triggering AI services
├── requirements/
├── .env.example
├── manage.py
└── celery_app.py
```

---

## 2. Roles & Permissions (RBAC)

The system enforces strict Role-Based Access Control (RBAC):
* **Admin / Manager**: Full access to all modules + AI Managerial Insights + Global Chatbot context.
* **HR**: Manage `Employee` (CRUD), view attendance, run CV Analysis, HR-scoped Chatbot queries.
* **Finance**: Manage `Invoice` (CRUD), track payments, view revenue, read-only access to completed Sales Orders.
* **Inventory**: Manage `Product` (CRUD), monitor stock limits, receive low-stock alerts.
* **Sales Representative**: Create `SalesOrder`, view `Product` catalog (cannot edit stock/prices directly), uses simplified mobile-friendly views.

---

## 3. Database Design (Core Models & Relationships)

### Users & HR
* **User**: `id`, `username`, `role` (ADMIN, HR, FINANCE, INVENTORY, SALES).
* **Employee**: `user` (1-to-1), `salary_basis`, `department`.
* **Attendance**: `employee` (FK), `check_in`, `check_out`.

### Inventory & Sales
* **Product**: `make_id`, `name`, `price`, `stock_quantity`, `min_stock_alert`.
* **SalesOrder**: `created_by` (FK User->Sales), `status` (Pending, Confirmed, Invoiced).
* **OrderItem**: `order` (FK), `product` (FK), `quantity`, `price_at_sale`.
* *Workflow*: Creating a `SalesOrder` automatically deducts `stock_quantity` from `Product`.

### Finance
* **Invoice**: `order` (1-to-1), `total_amount`, `status` (Unpaid, Paid).
* **Payment**: `invoice` (FK), `amount_paid`, `date`.
* *Workflow*: Finance sees Confirmed `SalesOrder`s and generates `Invoice`s.

---

## 4. AI Integration: The Contextual Chatbot

The chatbot is hosted at `/api/ai/chat/` and utilizes a detached service architecture that reads the user's role to determine available system context.

### Example AI Service (`apps/ai/services/chatbot.py`)
```python
from typing import Dict, Any, List

def process_chat_query(user, query: str, history: List[Dict] = None) -> Dict[str, Any]:
    """
    Mock AI Chatbot Service. 
    Respects RBAC by checking user.role before returning data or formulating context.
    Ready to be upgraded to standard RAG pipeline.
    """
    history = history or []
    
    # Context gathering logic based on roles
    context_data = ""
    if user.role == 'ADMIN':
        context_data = "System context: Sales are high, stock is low."
    elif user.role == 'HR':
        context_data = "HR context: 3 employees absent today."
        if "sales" in query.lower():
            return {"answer": "You do not have permission to view sales data.", "confidence": 1.0}
    elif user.role == 'SALES':
        context_data = "Sales context: Current catalog has 50 items."

    # Future integration: call OpenAI / LLM with context_data and history
    # mock_llm_call(query, context_data)
    
    # Return response payload
    return {
        "answer": f"Mock response answering: '{query}' using {user.role} context.",
        "confidence": 0.85
    }
```

### Example AI Endpoint (`apps/ai/views.py`)
```python
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from apps.ai.services.chatbot import process_chat_query

class ChatbotView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        query = request.data.get('query')
        history = request.data.get('history', [])
        
        if not query:
            return Response({"error": "Query is required"}, status=400)
            
        result = process_chat_query(user=request.user, query=query, history=history)
        
        return Response({
            "answer": result['answer'],
            "confidence": result['confidence']
        })
```

---

## 5. Cross-Module Workflows

### Sales to Inventory Workflow (`apps/sales/services.py`)
Because models are deeply interconnected, service handlers must guarantee transactional integrity. For example, creating a Sales Order deducts inventory counts atomically:

```python
from django.db import transaction
from apps.sales.models import SalesOrder, OrderItem
from apps.inventory.models import Product

@transaction.atomic
def create_sales_order(user, items_data: list):
    """
    Expects items_data = [{'product_id': 1, 'quantity': 2}, ...]
    Throws an Exception and rolls back via @transaction.atomic if stock is insufficient.
    """
    order = SalesOrder.objects.create(created_by=user, status='PENDING')
    
    for item in items_data:
        # Select for update prevents race conditions if multiple reps sell simultaneously
        product = Product.objects.select_for_update().get(id=item['product_id'])
        
        if product.stock_quantity < item['quantity']:
            raise ValueError(f"Not enough stock for {product.name}")
            
        # Deduct stock
        product.stock_quantity -= item['quantity']
        product.save()
        
        # Create Order Item relationship
        OrderItem.objects.create(
            order=order, 
            product=product, 
            quantity=item['quantity'], 
            price_at_sale=product.price
        )
        
    return order
```
