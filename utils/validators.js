const validateEmail = (email) => {
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  const phoneRegex = /^\d{10,15}$/;
  return phoneRegex.test(phone);
};

const validateUserData = (userData) => {
  const errors = [];

  if (!userData.fullName || userData.fullName.trim().length < 3) {
    errors.push('Full name must be at least 3 characters');
  }

  if (!userData.email || !validateEmail(userData.email)) {
    errors.push('Invalid email format');
  }

  if (!userData.phone || !validatePhone(userData.phone)) {
    errors.push('Phone must be 10-15 digits');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = {
  validateEmail,
  validatePhone,
  validateUserData,
};
