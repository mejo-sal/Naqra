from django.core.management.base import BaseCommand, CommandError
from django.utils.translation import gettext_lazy as _
from apps.users.models import Role, Permission, Company, NaqrahUser
from django.utils.crypto import get_random_string


class Command(BaseCommand):
    help = 'Initialize Naqrah system with roles, permissions, and super admin'

    def add_arguments(self, parser):
        parser.add_argument(
            '--create-superuser',
            action='store_true',
            help='Create super admin user',
        )
        parser.add_argument(
            '--email',
            type=str,
            help='Super admin email',
        )
        parser.add_argument(
            '--password',
            type=str,
            help='Super admin password',
        )
        parser.add_argument(
            '--company-name',
            type=str,
            default='Naqrah Head Office',
            help='Default company name',
        )

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Initializing Naqrah system...'))

        # Create roles
        self.stdout.write('Creating system roles...')
        self.create_roles()

        # Create default company
        self.stdout.write('Creating default company...')
        company = self.create_default_company(options.get('company_name', 'Naqrah Head Office'))

        # Create super admin
        if options.get('create_superuser'):
            email = options.get('email')
            password = options.get('password')

            if not email:
                raise CommandError('--email is required when --create-superuser is used')

            if not password:
                password = get_random_string(12)
                self.stdout.write(
                    self.style.WARNING(f'Generated password: {password}')
                )

            self.create_superuser(email, password, company)

        self.stdout.write(self.style.SUCCESS('✓ System initialized successfully!'))
        self.stdout.write(self.style.SUCCESS('\nYou can now:'))
        self.stdout.write('1. Use the super admin account to create users')
        self.stdout.write('2. Login to Django admin to manage roles and permissions')
        self.stdout.write('3. Start using the API at /api/v1/')

    def create_roles(self):
        """Create system roles"""
        roles_data = [
            {
                'name': 'manager',
                'description': 'Manager - Full access to all modules'
            },
            {
                'name': 'hr',
                'description': 'HR - Human Resources Department'
            },
            {
                'name': 'inventory',
                'description': 'Inventory - Stock and Supplier Management'
            },
            {
                'name': 'sales',
                'description': 'Sales - Orders, Customers, and Invoices'
            },
            {
                'name': 'finance',
                'description': 'Finance - Payments, Expenses, and Reports'
            },
        ]

        for role_data in roles_data:
            role, created = Role.objects.get_or_create(
                name=role_data['name'],
                defaults={
                    'description': role_data['description'],
                    'is_system': True,
                    'is_active': True,
                }
            )
            if created:
                self.stdout.write(f'  ✓ Created role: {role.get_name_display()}')
            else:
                self.stdout.write(f'  - Role already exists: {role.get_name_display()}')

        # Create permissions for each role
        self.create_permissions()

    def create_permissions(self):
        """Create default permissions for each role"""
        self.stdout.write('Creating permissions...')

        # Define permissions for each role
        permissions_map = {
            'manager': [
                ('employees', 'view'),
                ('employees', 'create'),
                ('employees', 'update'),
                ('employees', 'delete'),
                ('attendance', 'view'),
                ('attendance', 'create'),
                ('attendance', 'update'),
                ('attendance', 'delete'),
                ('payroll', 'view'),
                ('payroll', 'create'),
                ('payroll', 'update'),
                ('payroll', 'delete'),
                ('products', 'view'),
                ('products', 'create'),
                ('products', 'update'),
                ('products', 'delete'),
                ('stock', 'view'),
                ('stock', 'create'),
                ('stock', 'update'),
                ('stock', 'delete'),
                ('suppliers', 'view'),
                ('suppliers', 'create'),
                ('suppliers', 'update'),
                ('suppliers', 'delete'),
                ('orders', 'view'),
                ('orders', 'create'),
                ('orders', 'update'),
                ('orders', 'delete'),
                ('customers', 'view'),
                ('customers', 'create'),
                ('customers', 'update'),
                ('customers', 'delete'),
                ('invoices', 'view'),
                ('invoices', 'create'),
                ('invoices', 'update'),
                ('invoices', 'delete'),
                ('payments', 'view'),
                ('payments', 'create'),
                ('payments', 'update'),
                ('payments', 'delete'),
                ('expenses', 'view'),
                ('expenses', 'create'),
                ('expenses', 'update'),
                ('expenses', 'delete'),
                ('reports', 'view'),
                ('reports', 'create'),
                ('reports', 'update'),
                ('reports', 'delete'),
                ('users', 'view'),
                ('roles', 'view'),
            ],
            'hr': [
                ('employees', 'view'),
                ('employees', 'create'),
                ('employees', 'update'),
                ('attendance', 'view'),
                ('attendance', 'create'),
                ('attendance', 'update'),
                ('payroll', 'view'),
                ('payroll', 'create'),
                ('payroll', 'update'),
                ('reports', 'view'),
            ],
            'inventory': [
                ('products', 'view'),
                ('products', 'create'),
                ('products', 'update'),
                ('stock', 'view'),
                ('stock', 'create'),
                ('stock', 'update'),
                ('suppliers', 'view'),
                ('suppliers', 'create'),
                ('suppliers', 'update'),
                ('reports', 'view'),
            ],
            'sales': [
                ('orders', 'view'),
                ('orders', 'create'),
                ('orders', 'update'),
                ('customers', 'view'),
                ('customers', 'create'),
                ('customers', 'update'),
                ('invoices', 'view'),
                ('invoices', 'create'),
                ('invoices', 'update'),
                ('products', 'view'),
                ('reports', 'view'),
            ],
            'finance': [
                ('payments', 'view'),
                ('payments', 'create'),
                ('payments', 'update'),
                ('expenses', 'view'),
                ('expenses', 'create'),
                ('expenses', 'update'),
                ('invoices', 'view'),
                ('reports', 'view'),
                ('reports', 'create'),
                ('reports', 'update'),
            ],
        }

        for role_name, perms in permissions_map.items():
            role = Role.objects.get(name=role_name)
            count = 0
            for module, action in perms:
                perm, created = Permission.objects.get_or_create(
                    role=role,
                    module=module,
                    action=action,
                )
                if created:
                    count += 1
            if count > 0:
                self.stdout.write(f'  ✓ Created {count} permissions for {role.get_name_display()}')

    def create_default_company(self, company_name):
        """Create default company"""
        company, created = Company.objects.get_or_create(
            slug='head-office',
            defaults={
                'name': company_name,
                'email': 'contact@naqrah.com',
                'phone': '+966144449123',
                'is_active': True,
            }
        )
        if created:
            self.stdout.write(f'  ✓ Created company: {company.name}')
        else:
            self.stdout.write(f'  - Company already exists: {company.name}')

        return company

    def create_superuser(self, email, password, company):
        """Create super admin user"""
        if NaqrahUser.objects.filter(email=email).exists():
            self.stdout.write(self.style.WARNING(f'  - Super admin already exists: {email}'))
            return

        user = NaqrahUser.objects.create_superuser(
            email=email,
            password=password,
            first_name='Super',
            last_name='Admin',
            company=company,
        )
        user.is_first_login = False
        user.save()

        self.stdout.write(self.style.SUCCESS(f'  ✓ Created super admin: {email}'))
