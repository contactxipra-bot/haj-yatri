from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from api.models import Application, Document, Payment, Accommodation, Transport, Notification, AuditLog, PilgrimProfile
from api.serializers import (ApplicationSerializer, DocumentSerializer, PaymentSerializer, 
                           AccommodationSerializer, TransportSerializer, NotificationSerializer, 
                           AuditLogSerializer, PilgrimProfileSerializer)

class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')

class IsPilgrimUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'pilgrim')


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Application.objects.all()
        return Application.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DocumentViewSet(viewsets.ModelViewSet):
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Document.objects.all()
        return Document.objects.filter(application__user=self.request.user)


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Payment.objects.all()
        return Payment.objects.filter(application__user=self.request.user)


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Notification.objects.all()
        # Broadcast (user=None) or specific to user
        return Notification.objects.filter(user__in=[self.request.user, None])

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response({'status': 'notification marked as read'})


class PilgrimProfileViewSet(viewsets.ModelViewSet):
    serializer_class = PilgrimProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return PilgrimProfile.objects.all()
        return PilgrimProfile.objects.filter(user=self.request.user)


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminUser]
    queryset = AuditLog.objects.all()


class AdminDashboardView(viewsets.ViewSet):
    permission_classes = [IsAdminUser]

    def list(self, request):
        total_users = PilgrimProfile.objects.count()
        total_applications = Application.objects.count()
        pending_applications = Application.objects.filter(status='submitted').count()
        approved_applications = Application.objects.filter(status='approved').count()

        return Response({
            "total_users": total_users,
            "total_applications": total_applications,
            "pending_applications": pending_applications,
            "approved_applications": approved_applications
        })

class HealthCheckView(viewsets.ViewSet):
    permission_classes = [permissions.AllowAny]

    def list(self, request):
        return Response({"status": "ok", "message": "Django Backend is running"})
