from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, PasswordResetOTP

class UserAdmin(BaseUserAdmin):
    list_display = ('id', 'email', 'name', 'phone_number', 'role', 'is_email_verified', 'is_staff', 'is_superuser', 'created_at')
    list_filter = ('role', 'is_email_verified', 'is_staff', 'is_superuser', 'is_active')
    search_fields = ('email', 'name', 'phone_number')
    ordering = ('id',)

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('name', 'phone_number', 'role', 'preferred_budget', 'is_email_verified')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'phone_number', 'password', 'role', 'is_staff', 'is_superuser'),
        }),
    )

class PasswordResetOTPAdmin(admin.ModelAdmin):
    list_display = ('email', 'created_at', 'expires_at', 'attempts', 'is_verified', 'is_used')
    list_filter = ('is_verified', 'is_used', 'created_at')
    search_fields = ('email',)
    readonly_fields = ('otp_hash', 'salt', 'created_at', 'reset_token')

admin.site.register(User, UserAdmin)
admin.site.register(PasswordResetOTP, PasswordResetOTPAdmin)
