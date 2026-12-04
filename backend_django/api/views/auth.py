from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate
from api.models import User, PilgrimProfile
from api.serializers import UserSerializer

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        if not data:
            return Response({"message": "Invalid request"}, status=status.HTTP_400_BAD_REQUEST)

        name = data.get('name')
        email = data.get('email')
        phone = data.get('phone')
        password = data.get('password')

        if not name or not email or not phone or not password:
            return Response({"message": "Invalid request"}, status=status.HTTP_400_BAD_REQUEST)

        email = email.lower()

        if len(phone) != 10 or not phone.isdigit():
            return Response({"message": "Invalid request"}, status=status.HTTP_400_BAD_REQUEST)

        if len(password) < 8:
            return Response({"message": "Invalid request"}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(email=email).exists():
            return Response({"message": "Email already registered"}, status=status.HTTP_409_CONFLICT)

        user = User.objects.create_user(
            email=email,
            name=name,
            phone=phone,
            password=password,
            role='pilgrim',
            is_active=True
        )
        PilgrimProfile.objects.create(user=user)

        serializer = UserSerializer(user)
        return Response({
            "message": "Registration successful",
            "user": serializer.data
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        if not data:
            return Response({"message": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)

        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            return Response({"message": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)

        email = email.lower()
        user = authenticate(email=email, password=password)

        if not user or not user.is_active:
            return Response({"message": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)

        refresh = RefreshToken.for_user(user)
        # Add custom claims if needed, simplejwt handles standard ones
        refresh['role'] = user.role

        serializer = UserSerializer(user)
        return Response({
            "message": "Login successful",
            "access_token": str(refresh.access_token),
            "user": serializer.data
        }, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response({
            "user": serializer.data
        }, status=status.HTTP_200_OK)
