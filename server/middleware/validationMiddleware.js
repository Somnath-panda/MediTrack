// Validation middleware for user registration and login inputs
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ message: 'Name is required' });
  }

  if (!email || email.trim() === '') {
    return res.status(400).json({ message: 'Email is required' });
  }

  // Basic email pattern regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || email.trim() === '') {
    return res.status(400).json({ message: 'Email is required' });
  }

  if (!password) {
    return res.status(400).json({ message: 'Password is required' });
  }

  next();
};

const validateMedicine = (req, res, next) => {
  const { name, dosage, start_date, end_date, stock, threshold } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ message: 'Medicine name is required.' });
  }

  if (dosage) {
    const dosageTrim = dosage.trim();
    const leadingNumber = dosageTrim.match(/^[-+]?\d*\.?\d+/);
    if (/-\s*\d+/.test(dosageTrim) || (leadingNumber && parseFloat(leadingNumber[0]) <= 0)) {
      return res.status(400).json({ message: 'Dose size must be a positive amount and cannot contain negative values.' });
    }
  }

  const stockNum = Number(stock);
  const thresholdNum = Number(threshold);
  if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
    return res.status(400).json({ message: 'Supply Left (stock) must be a non-negative integer.' });
  }
  if (isNaN(thresholdNum) || thresholdNum < 0 || !Number.isInteger(thresholdNum)) {
    return res.status(400).json({ message: 'Alert threshold must be a non-negative integer.' });
  }

  if (!start_date || isNaN(Date.parse(start_date))) {
    return res.status(400).json({ message: 'Start date must be a valid date.' });
  }

  if (end_date && String(end_date).trim() !== '') {
    if (isNaN(Date.parse(end_date))) {
      return res.status(400).json({ message: 'End date must be a valid date.' });
    }
    const start = new Date(start_date);
    const end = new Date(end_date);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    if (end < start) {
      return res.status(400).json({ message: 'End date cannot be earlier than start date.' });
    }
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateMedicine
};
