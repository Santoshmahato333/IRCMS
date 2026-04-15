const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{12,}$/;

export function validatePasswordStrength(password: string) {
  if (!PASSWORD_REGEX.test(password)) {
    return {
      valid: false,
      message: 'Password must be 12+ chars with uppercase, number, and special character.'
    };
  }

  return { valid: true, message: '' };
}

export function isOtpEnabled() {
  return (process.env.AUTH_OTP_ENABLED ?? 'false').toLowerCase() === 'true';
}

export function verifyOtpCode(otp: string | undefined) {
  if (!isOtpEnabled()) {
    return true;
  }

  const expected = process.env.AUTH_OTP_CODE ?? '123456';
  return typeof otp === 'string' && otp.trim() === expected;
}
