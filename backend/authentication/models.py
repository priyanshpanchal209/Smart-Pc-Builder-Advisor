from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

class UserManager(BaseUserManager):
    def create_user(self, email, name, password=None, **extra_fields):
        """Creates and saves a User with the given email, name, and password."""
        if not email:
            raise ValueError("Users must have an email address")
        email = self.normalize_email(email)
        user = self.model(email=email, name=name, **extra_fields)
        user.set_password(password)  # Secure Django password hashing
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password=None, **extra_fields):
        """Creates and saves a superuser."""
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        return self.create_user(email, name, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    """Custom User model for Smart PC Build Advisor where email is the unique identifier."""
    ROLE_CHOICES = (
        ('user', 'User'),
        ('admin', 'Admin'),
    )

    email = models.EmailField(unique=True, max_length=255)
    name = models.CharField(max_length=255)
    phone_number = models.CharField(max_length=20, blank=True, null=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='user')
    is_email_verified = models.BooleanField(default=False)
    preferred_budget = models.CharField(max_length=50, blank=True, null=True)
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    def __str__(self):
        return f"{self.name} ({self.email})"


import secrets
import hashlib
import hmac
from django.utils import timezone
from datetime import timedelta

class PasswordResetOTP(models.Model):
    """
    Secure Password Reset OTP Model:
    - Cryptographically random 6-digit OTP
    - Hashed storage with unique per-request salt (SHA-256)
    - 5-minute strict expiration window
    - Brute-force protection: max 5 attempts before irreversible lockout
    - Resend cooldown: 60 seconds minimum interval
    - Single-use guarantee: marked used immediately on password reset
    - Secure one-time reset token issued upon successful verification
    """
    email = models.EmailField(max_length=255, db_index=True)
    otp_hash = models.CharField(max_length=128)
    salt = models.CharField(max_length=64)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    max_attempts = models.PositiveSmallIntegerField(default=5)
    is_verified = models.BooleanField(default=False)
    is_used = models.BooleanField(default=False)
    reset_token = models.CharField(max_length=128, blank=True, null=True, db_index=True)
    resend_available_at = models.DateTimeField()

    class Meta:
        verbose_name = "Password Reset OTP"
        verbose_name_plural = "Password Reset OTPs"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['email', 'is_used', 'is_verified']),
        ]

    def __str__(self):
        status = "Used" if self.is_used else ("Verified" if self.is_verified else "Pending")
        return f"OTP for {self.email} ({status}, Exp: {self.expires_at})"

    @classmethod
    def generate_otp(cls):
        """Generates an unbiased cryptographically secure 6-digit numeric OTP (100000 - 999999)."""
        return f"{secrets.randbelow(900000) + 100000}"

    @classmethod
    def hash_otp(cls, otp_str, salt):
        """Hashes OTP with salt using SHA-256."""
        return hashlib.sha256(f"{salt}:{otp_str}".encode('utf-8')).hexdigest()

    def check_otp(self, candidate_otp):
        """Verifies candidate OTP using constant-time comparison to prevent timing attacks."""
        if not candidate_otp:
            return False
        candidate_hash = self.hash_otp(str(candidate_otp).strip(), self.salt)
        return hmac.compare_digest(self.otp_hash, candidate_hash)

    def is_expired(self):
        """Returns True if the OTP has expired past its 5-minute window."""
        return timezone.now() > self.expires_at

    def can_resend(self):
        """Returns True if the 60-second cooldown period has elapsed."""
        return timezone.now() >= self.resend_available_at

    def seconds_until_resend(self):
        """Returns remaining seconds for resend cooldown."""
        now = timezone.now()
        if now >= self.resend_available_at:
            return 0
        return int((self.resend_available_at - now).total_seconds())

