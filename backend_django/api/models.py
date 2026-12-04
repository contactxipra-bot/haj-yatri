from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

class UserManager(BaseUserManager):
    def create_user(self, email, name, phone, password=None, **extra_fields):
        if not email:
            raise ValueError('Users must have an email address')
        email = self.normalize_email(email)
        user = self.model(email=email, name=name, phone=phone, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, phone, password=None, **extra_fields):
        extra_fields.setdefault('role', 'admin')
        return self.create_user(email, name, phone, password, **extra_fields)


class User(AbstractBaseUser):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True, max_length=120)
    phone = models.CharField(max_length=20)
    role = models.CharField(max_length=20, default='pilgrim') # 'pilgrim' or 'admin'
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name', 'phone']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return self.email


class PilgrimProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='pilgrim_profile')
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, null=True, blank=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    state = models.CharField(max_length=100, null=True, blank=True)
    pincode = models.CharField(max_length=20, null=True, blank=True)
    passport_no = models.CharField(max_length=50, null=True, blank=True)
    passport_expiry = models.DateField(null=True, blank=True)
    aadhaar_no = models.CharField(max_length=20, null=True, blank=True)
    emergency_contact_name = models.CharField(max_length=100, null=True, blank=True)
    emergency_contact_phone = models.CharField(max_length=20, null=True, blank=True)

    class Meta:
        db_table = 'pilgrim_profile'


class Application(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='applications')
    application_no = models.CharField(max_length=50, unique=True, null=True, blank=True)
    haj_year = models.IntegerField()
    category = models.CharField(max_length=50, null=True, blank=True)
    embarkation_point = models.CharField(max_length=100, null=True, blank=True)
    companions_count = models.IntegerField(default=0)
    status = models.CharField(max_length=20, default='draft') # draft, submitted, under_review, approved, rejected
    remarks = models.TextField(null=True, blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'applications'


class Document(models.Model):
    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name='documents')
    doc_type = models.CharField(max_length=50)
    original_filename = models.CharField(max_length=255)
    stored_path = models.CharField(max_length=500)
    file_size = models.IntegerField()
    status = models.CharField(max_length=20, default='pending') # missing, pending, verified, rejected
    remarks = models.TextField(null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    verified_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_documents')
    verified_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'documents'


class Payment(models.Model):
    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_mode = models.CharField(max_length=50) # NEFT, Cheque, DD, Cash
    reference_no = models.CharField(max_length=100)
    status = models.CharField(max_length=20, default='pending') # pending, paid, failed
    receipt_no = models.CharField(max_length=100, unique=True, null=True, blank=True)
    confirmed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='confirmed_payments')
    created_at = models.DateTimeField(auto_now_add=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'payments'


class Accommodation(models.Model):
    application = models.OneToOneField(Application, on_delete=models.CASCADE, related_name='accommodation')
    building_name = models.CharField(max_length=255)
    room_no = models.CharField(max_length=50)
    city = models.CharField(max_length=100)
    check_in_date = models.DateField()
    check_out_date = models.DateField()

    class Meta:
        db_table = 'accommodation'


class Transport(models.Model):
    application = models.OneToOneField(Application, on_delete=models.CASCADE, related_name='transport')
    mode = models.CharField(max_length=50) # flight, bus
    carrier_name = models.CharField(max_length=100)
    pnr_no = models.CharField(max_length=50, null=True, blank=True)
    from_location = models.CharField(max_length=100)
    to_location = models.CharField(max_length=100)
    departure_datetime = models.DateTimeField()

    class Meta:
        db_table = 'transport'


class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='notifications') # NULL means broadcast
    title = models.CharField(max_length=255)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'


class AuditLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='audit_logs')
    action = models.CharField(max_length=255)
    entity = models.CharField(max_length=100)
    entity_id = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_log'
