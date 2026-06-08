import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from apps.users.models import NaqrahUser, Company, Role, UserRole

def create_test_data():
    # 1. Create a company
    company, _ = Company.objects.get_or_create(
        name="Naqrah Test Company",
        slug="naqrah-test",
        email="contact@naqrah.com"
    )

    # 2. Create Roles
    role_manager, _ = Role.objects.get_or_create(name='manager', defaults={'description': 'Manager'})
    role_hr, _ = Role.objects.get_or_create(name='hr', defaults={'description': 'HR'})
    role_finance, _ = Role.objects.get_or_create(name='finance', defaults={'description': 'Accountant'})
    role_inventory, _ = Role.objects.get_or_create(name='inventory', defaults={'description': 'Warehouse'})

    # 3. Create Users
    users_to_create = [
        {'email': 'manager@naqrah.com', 'role': role_manager, 'first_name': 'Test', 'last_name': 'Manager'},
        {'email': 'hr@naqrah.com', 'role': role_hr, 'first_name': 'Test', 'last_name': 'HR'},
        {'email': 'accountant@naqrah.com', 'role': role_finance, 'first_name': 'Test', 'last_name': 'Accountant'},
        {'email': 'warehouse@naqrah.com', 'role': role_inventory, 'first_name': 'Test', 'last_name': 'Warehouse'},
    ]

    for ud in users_to_create:
        user, created = NaqrahUser.objects.get_or_create(
            email=ud['email'],
            defaults={
                'first_name': ud['first_name'],
                'last_name': ud['last_name'],
                'company': company,
                'is_active': True,
                'is_first_login': False,
            }
        )
        if created:
            user.set_password('password123')
            user.save()
        
        # Assign role
        UserRole.objects.get_or_create(user=user, role=ud['role'])

        # Create Employee Profile
        department_mapping = {
            'manager': 'Operations',
            'hr': 'HR',
            'finance': 'Finance',
            'inventory': 'Operations'
        }
        
        from apps.hr.models import Employee
        Employee.objects.get_or_create(
            user=user,
            defaults={
                'full_name': f"{ud['first_name']} {ud['last_name']}",
                'email': ud['email'],
                'phone': '+1 234 567 8900',
                'department': department_mapping.get(ud['role'].name, 'Engineering'),
                'position': ud['role'].description,
                'employment_type': 'Full-time',
                'company': company,
                'status': 'active'
            }
        )

    print("Test users and Employee profiles created successfully!")

    # 4. Create some ActivityLogs
    from apps.hr.models import ActivityLog, LeaveRequest, Employee
    ActivityLog.objects.get_or_create(
        company=company,
        icon='joined',
        color='#00C950',
        text='Test Manager logged into the system for the first time.'
    )
    ActivityLog.objects.get_or_create(
        company=company,
        icon='training',
        color='#FF6900',
        text='New compliance training program is now available.'
    )

    # 5. Create some LeaveRequests
    hr_emp = Employee.objects.filter(company=company, department='HR').first()
    if hr_emp:
        from django.utils import timezone
        import datetime
        LeaveRequest.objects.get_or_create(
            employee=hr_emp,
            company=company,
            defaults={
                'leave_type': 'Sick Leave',
                'from_date': timezone.now().date() - datetime.timedelta(days=2),
                'to_date': timezone.now().date() - datetime.timedelta(days=1),
                'reason': 'Fever',
                'status': 'approved'
            }
        )

    # 6. Finance Mock Data
    from apps.finance.models import Account, Invoice, Payment
    sales_acc, _ = Account.objects.get_or_create(id='4000', company=company, defaults={'name': 'Product Sales', 'type': 'Revenue'})
    receivable_acc, _ = Account.objects.get_or_create(id='1100', company=company, defaults={'name': 'Accounts Receivable', 'type': 'Asset'})
    
    Invoice.objects.get_or_create(
        id='INV-2025-001',
        company=company,
        defaults={
            'invoice_type': 'sales',
            'client': 'Test Corp Ltd',
            'amount': 5500.00,
            'status': 'Draft',
            'due_date': timezone.now().date() + datetime.timedelta(days=30)
        }
    )

    # 7. Inventory Mock Data
    from apps.inventory.models import Product, Warehouse, PurchaseOrder
    warehouse, _ = Warehouse.objects.get_or_create(company=company, name='Main Warehouse', location='Riyadh')
    prod1, _ = Product.objects.get_or_create(
        company=company,
        sku='SKU-001',
        defaults={'name': 'Laptop XPS', 'price': 1200.00, 'stock_quantity': 50, 'min_stock_alert': 10}
    )

    po, _ = PurchaseOrder.objects.get_or_create(
        id='PO-2025-001',
        company=company,
        supplier='Dell Distribution',
        defaults={
            'total': 24000.00,
            'status': 'pending',
            'expected_date': timezone.now().date() + datetime.timedelta(days=14)
        }
    )

    print("Finance and Inventory data created successfully!")

    print("Emails: manager@naqrah.com, hr@naqrah.com, accountant@naqrah.com, warehouse@naqrah.com")
    print("Password: password123")

if __name__ == "__main__":
    create_test_data()
