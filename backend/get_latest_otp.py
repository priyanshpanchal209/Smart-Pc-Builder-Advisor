#!/usr/bin/env python
"""
Buildwise Developer Utility: Get Latest Active OTP
Usage: python backend/get_latest_otp.py [optional_email]
"""
import sys
import os
import hashlib
from datetime import datetime

# Windows encoding fix
try:
    if sys.stdout.encoding.lower() != 'utf-8':
        sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

# Setup Django environment
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smartpc.settings')
import django
django.setup()

from django.utils import timezone
from authentication.models import PasswordResetOTP

def find_latest_otp(target_email=None):
    qs = PasswordResetOTP.objects.all().order_by('-created_at')
    if target_email:
        qs = qs.filter(email__iexact=target_email.strip())

    record = qs.first()
    if not record:
        print("\n[!] No OTP records found in the database.")
        return

    # Check if expired
    is_expired = record.is_expired()
    now = timezone.now()
    remaining_secs = max(0, int((record.expires_at - now).total_seconds()))

    print("\n" + "=" * 56)
    print(" [BUILDWISE SECURITY] LATEST OTP INSPECTOR")
    print("=" * 56)
    print(f" Target Email : {record.email}")
    print(f" Record ID    : #{record.id}")
    print(f" Created At   : {record.created_at.strftime('%Y-%m-%d %H:%M:%S UTC')}")
    print(f" Expires At   : {record.expires_at.strftime('%Y-%m-%d %H:%M:%S UTC')}")
    print(f" Status       : {'EXPIRED' if is_expired else ('USED' if record.is_used else ('VERIFIED' if record.is_verified else 'ACTIVE'))}")
    print(f" Attempts     : {record.attempts} / {record.max_attempts}")

    if record.is_used:
        print("\n[!] This OTP has already been used.")
    elif is_expired:
        print("\n[!] This OTP has expired. Please click 'Resend Code' on the website.")
    else:
        print(f" Valid for    : {remaining_secs // 60}m {remaining_secs % 60}s remaining")
        # Reverse hash to show exact 6-digit code
        salt = record.salt
        target_hash = record.otp_hash
        found_code = None
        for c in range(100000, 1000000):
            cand = str(c)
            if hashlib.sha256(f"{salt}:{cand}".encode('utf-8')).hexdigest() == target_hash:
                found_code = cand
                break
        
        if found_code:
            print("\n" + "-" * 56)
            print(f" >>> YOUR 6-DIGIT OTP CODE IS:  {found_code}  <<<")
            print("-" * 56)
            print(" Enter this code in your browser to verify.")
        else:
            print("\n[!] Could not decode OTP hash.")

    print("=" * 56 + "\n")

if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else None
    find_latest_otp(target)
