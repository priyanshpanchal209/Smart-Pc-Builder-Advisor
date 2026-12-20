from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    """Serializer for user details."""
    class Meta:
        model = User
        fields = ('id', 'name', 'email', 'phone_number', 'role', 'is_email_verified', 'preferred_budget', 'created_at')

class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ('email', 'name', 'password', 'phone_number')

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data['email'],
            name=validated_data['name'],
            password=validated_data['password'],
            phone_number=validated_data.get('phone_number', None)
        )

class LoginSerializer(serializers.Serializer):
    """Serializer for authentication request with email, password, and CAPTCHA."""
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    captcha = serializers.CharField()
    captcha_key = serializers.CharField(required=False, allow_blank=True)
