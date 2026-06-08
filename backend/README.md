# NAQRA ERP

NAQRA ERP is an AI-integrated Enterprise Resource Planning system aimed at SMEs. It provides a clean, domain-driven backend architecture powered by Django and Django REST Framework, with scalable support for AI pipelines and celery-based task management.

## Project Structure

```text
naqra_erp/
├── config/                     # Main routing & configuration
│   ├── settings/               # Split settings (base, local, production)
│   └── urls.py                 # Main URL routing (/api/...)
├── apps/                       # Contains all functional ERP modules
│   ├── core/                   # Shared utilities (BaseModel, exceptions, permissions)
│   ├── users/                  # Authentication & Role Definitions
│   ├── hr/                     # Human Resources (Employees, Attendance)
│   ├── inventory/              # Stock Management (Products, Stock)
│   ├── sales/                  # Sales Operations (Orders, Items)
│   ├── finance/                # Accounting (Invoices, Payments)
│   └── ai/                     # AI Integration Layer (CV Analysis, Chatbot)
│       └── services/           # The specialized AI business logic
├── requirements/               # Python dependencies
├── .env.example                # Environment variables template
├── manage.py
└── celery_app.py               # Async task configuration
```

## System Roles & Permissions (RBAC)

The system supports strict Role-Based Access Control configured in `apps/core/permissions.py`. The 5 primary roles are:

1. **HR (Human Resources)**
   - Manage employees (CRUD)
   - Track attendance (check-in / check-out), base salaries, and performance
   - Access AI CV analysis pipelines for candidates

2. **Finance (Accounting)**
   - Manage invoices (CRUD)
   - Track incoming payments
   - Read-only access to Confirmed Sales Orders to generate linked invoices
   - View revenue reports

3. **Inventory**
   - Manage product catalogs (CRUD)
   - Track and manipulate stock quantities
   - Monitor low-stock alerts and history

4. **Sales Representative (Field User)**
   - Highly restricted, simplified scope
   - Can ONLY create Sales Orders and view available Products
   - Cannot access HR data, core financial reports, or inventory stock management logic

5. **Admin / Manager**
   - Full system override access
   - Can monitor all modules (HR performance, Sales, Finance, Inventory)
   - Exclusive access to global AI Insights and full-context Chatbot interactions

## Workflow & Data Integration

The backend is built so that modules interconnect cleanly using foreign keys rather than redundant data:
- **Sales -> Inventory**: When a `SalesOrder` is created by a Sales Rep, a service layer dynamically checks and deducts `stock_quantity` from the `Product` model inside the `inventory` app.
- **Sales -> Finance**: Once a `SalesOrder` is marked as 'Confirmed', the `finance` module treats it as actionable and generates an `Invoice` tied directly to the `SalesOrder`.
- **Users -> HR**: All `Employee` instances map 1-to-1 onto the system's core `User` authorization model.

## AI Integration Roadmap

The AI module (`apps/ai/`) uses a detached Service Layer architecture to prevent blocking HTTP views and to keep third-party LLM logic cleanly separated.

### 1. Context-Aware Chatbot (`/api/ai/chat/`)
- Located in `apps/ai/services/chatbot.py`.
- Acts as a smart assistant querying internal DB state.
- Strictly adheres to RBAC (e.g., HR role asking about finance data is rejected).
- Future upgrade path: RAG (Retrieval-Augmented Generation) mapping to vector databases.

### 2. Specialized Analysis
- **HR**: CV Parsing (`cv_analyzer.py`) – extracts skills, experiences, and assigns a match score linking back to recruitment jobs.
- **CRM/General**: Sentiment Analysis (`sentiment.py`) – assesses feedback or internal messaging for positive/negative flagging.

## Development & Usage Guide
*(Future deployment instructions, environment setup, database migrations, and `docker-compose` run steps will go here natively once implemented.)*
