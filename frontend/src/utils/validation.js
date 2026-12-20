/**
 * Frontend Validation Utility Functions
 */

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

export const validateLoginForm = ({ email, password, captcha }) => {
  if (!email || !email.trim()) {
    return { isValid: false, message: 'Please enter all required fields' };
  }
  if (!validateEmail(email.trim())) {
    return { isValid: false, message: 'Invalid email or password' };
  }
  if (!password) {
    return { isValid: false, message: 'Please enter all required fields' };
  }
  if (!captcha || !captcha.trim()) {
    return { isValid: false, message: 'Please enter all required fields' };
  }
  return { isValid: true, message: '' };
};
