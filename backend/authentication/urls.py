from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
     CaptchaView,
     LoginView,
     RegisterView,
     ForgotPasswordView,
     SendOTPView,
     VerifyOTPView,
     ResetPasswordView,
     UserProfileView,
     AdminUserManagementView
)

urlpatterns = [
     path('captcha/', CaptchaView.as_view(), name='auth_captcha'),
     path('login/', LoginView.as_view(), name='auth_login'),
     path('register/', RegisterView.as_view(), name='auth_register'),
     path('forgot-password/', ForgotPasswordView.as_view(), name='auth_forgot_password'),
     path('send-otp/', SendOTPView.as_view(), name='auth_send_otp'),
     path('verify-otp/', VerifyOTPView.as_view(), name='auth_verify_otp'),
     path('reset-password/', ResetPasswordView.as_view(), name='auth_reset_password'),
     path('profile/', UserProfileView.as_view(), name='auth_profile'),
     path('users/', AdminUserManagementView.as_view(), name='auth_users'),
     path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
 ]



