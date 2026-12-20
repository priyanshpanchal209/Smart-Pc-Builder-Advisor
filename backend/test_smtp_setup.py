#!/usr/bin/env python
"""
Buildwise SMTP Diagnostic Utility
Usage: python backend/test_smtp_setup.py
"""
import sys
import os

try:
    if sys.stdout.encoding.lower() != 'utf-8':
        sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smartpc.settings')
import django
django.setup()

from django.conf import settings
from django.core.mail import send_mail

print("\n" + "=" * 60)
print(" [BUILDWISE] SMTP EMAIL CONFIGURATION DIAGNOSTIC")
print("=" * 60)
print(f" EMAIL_BACKEND      : {settings.EMAIL_BACKEND}")
print(f" EMAIL_HOST         : {settings.EMAIL_HOST}")
print(f" EMAIL_PORT         : {settings.EMAIL_PORT}")
print(f" EMAIL_USE_TLS      : {settings.EMAIL_USE_TLS}")
print(f" EMAIL_HOST_USER    : {settings.EMAIL_HOST_USER or '(Not set - using console mode)'}")
print(f" EMAIL_HOST_PASSWORD: {'*' * len(settings.EMAIL_HOST_PASSWORD) if settings.EMAIL_HOST_PASSWORD else '(Not set)'}")
print(f" DEFAULT_FROM_EMAIL : {settings.DEFAULT_FROM_EMAIL}")
print("-" * 60)

if not settings.EMAIL_HOST_USER or not settings.EMAIL_HOST_PASSWORD:
    print("\n[!] STATUS: LOCAL CONSOLE MODE")
    print("    No real SMTP credentials found in backend/.env.")
    print("    Emails are NOT sent to real Gmail inboxes.")
    print("    They are printed to the Django server terminal only.")
    print("\n    To receive real emails at priyanshpanchal1109@gmail.com:")
    print("    1. Go to https://myaccount.google.com/apppasswords")
    print("    2. Generate a 16-character App Password.")
    print("    3. Put EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in backend/.env.")
else:
    print("\n[*] STATUS: SMTP CONFIGURED")
    print(f"    Testing SMTP connection to {settings.EMAIL_HOST}...")
    try:
        send_mail(
            subject="Buildwise SMTP Diagnostic Test",
            message="This is a diagnostic test email from your Buildwise PC Builder system.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.EMAIL_HOST_USER],
            fail_silently=False
        )
        print(f"    [+] SUCCESS: Test email successfully sent to {settings.EMAIL_HOST_USER}!")
    except Exception as e:
        print(f"    [-] SMTP ERROR: {e}")

print("=" * 60 + "\n")

