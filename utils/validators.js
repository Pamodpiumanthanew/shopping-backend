class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

function parsePositiveInt(value, fieldName) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`${fieldName} must be a positive integer.`, 400);
  }
  return num;
}

function validateCustomerInput(body, isUpdate = false) {
  const { full_name, email, phone, city, address } = body || {};
  const cleaned = {};

  if (!isUpdate || full_name !== undefined) {
    if (!full_name || typeof full_name !== 'string' || full_name.trim().length < 2) {
      throw new AppError('full_name is required and must be at least 2 characters.', 400);
    }
    cleaned.full_name = full_name.trim();
  }

  if (!isUpdate || email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
      throw new AppError('A valid email address is required.', 400);
    }
    cleaned.email = email.trim().toLowerCase();
  }

  if (!isUpdate || phone !== undefined) {
    if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
      throw new AppError('phone is required and must be at least 7 characters.', 400);
    }
    cleaned.phone = phone.trim();
  }

  if (!isUpdate || city !== undefined) {
    if (!city || typeof city !== 'string' || city.trim().length < 2) {
      throw new AppError('city is required.', 400);
    }
    cleaned.city = city.trim();
  }

  if (!isUpdate || address !== undefined) {
    if (!address || typeof address !== 'string' || address.trim().length < 5) {
      throw new AppError('address is required and must be at least 5 characters.', 400);
    }
    cleaned.address = address.trim();
  }

  if (isUpdate && Object.keys(cleaned).length === 0) {
    throw new AppError('Provide at least one field to update.', 400);
  }

  return cleaned;
}

function validateProductInput(body, isUpdate = false) {
  const { product_name, category, price, stock_quantity } = body || {};
  const cleaned = {};

  if (!isUpdate || product_name !== undefined) {
    if (!product_name || typeof product_name !== 'string' || product_name.trim().length < 2) {
      throw new AppError('product_name is required and must be at least 2 characters.', 400);
    }
    cleaned.product_name = product_name.trim();
  }

  if (!isUpdate || category !== undefined) {
    if (!category || typeof category !== 'string' || category.trim().length < 2) {
      throw new AppError('category is required.', 400);
    }
    cleaned.category = category.trim();
  }

  if (!isUpdate || price !== undefined) {
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      throw new AppError('price must be a number greater than 0.', 400);
    }
    cleaned.price = Number(parsedPrice.toFixed(2));
  }

  if (!isUpdate || stock_quantity !== undefined) {
    const parsedStock = Number(stock_quantity);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      throw new AppError('stock_quantity must be a non-negative integer.', 400);
    }
    cleaned.stock_quantity = parsedStock;
  }

  if (isUpdate && Object.keys(cleaned).length === 0) {
    throw new AppError('Provide at least one field to update.', 400);
  }

  return cleaned;
}

function validateOrderInput(body) {
  const { customer_id, product_id, quantity } = body || {};
  return {
    customer_id: parsePositiveInt(customer_id, 'customer_id'),
    product_id: parsePositiveInt(product_id, 'product_id'),
    quantity: parsePositiveInt(quantity, 'quantity'),
  };
}

module.exports = {
  AppError,
  parsePositiveInt,
  validateCustomerInput,
  validateProductInput,
  validateOrderInput,
};
