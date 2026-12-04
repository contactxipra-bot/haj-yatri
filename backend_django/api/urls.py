from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views.auth import RegisterView, LoginView, CurrentUserView
from .views.main import (ApplicationViewSet, DocumentViewSet, PaymentViewSet, 
                       NotificationViewSet, PilgrimProfileViewSet, AuditLogViewSet, 
                       AdminDashboardView, HealthCheckView)

router = DefaultRouter()
router.register(r'applications', ApplicationViewSet, basename='application')
router.register(r'documents', DocumentViewSet, basename='document')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'profile', PilgrimProfileViewSet, basename='profile')
router.register(r'admin/audit-logs', AuditLogViewSet, basename='audit-log')

urlpatterns = [
    path('auth/register', RegisterView.as_view(), name='register'),
    path('auth/login', LoginView.as_view(), name='login'),
    path('auth/me', CurrentUserView.as_view(), name='me'),
    
    path('admin/dashboard', AdminDashboardView.as_view({'get': 'list'}), name='admin-dashboard'),
    path('health', HealthCheckView.as_view({'get': 'list'}), name='health'),
    
    path('', include(router.urls)),
]
