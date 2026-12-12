export function friendlyError(message: string): string {
  const [code, arg] = message.split(/:(.*)/s);
  switch (code) {
    case 'COUPON_INVALID': return 'This coupon code is invalid or has expired.';
    case 'COUPON_MIN_ORDER': return 'Your order total is below the minimum for this coupon.';
    case 'COUPON_EXHAUSTED': return 'This coupon has reached its usage limit.';
    case 'EMPTY_CART': return 'Your cart is empty.';
    case 'INVALID_QUANTITY': return 'One of the quantities is not valid.';
    case 'INSUFFICIENT_STOCK': return `Not enough stock for ${arg ?? 'one of the items'}. Please reduce the quantity in your cart.`;
    case 'PRODUCT_UNAVAILABLE': return `${arg ?? 'An item'} is no longer available. Please remove it from your cart.`;
    case 'MIN_ORDER': return `The minimum order amount is ₹${arg ?? ''}.`;
    case 'COD_DISABLED': return 'Cash on Delivery is not available right now. Please pay online.';
    case 'ORDER_NOT_FOUND': return 'Order not found.';
    case 'ORDER_NOT_PAYABLE': return 'This order cannot be paid online.';
    case 'RAZORPAY_NOT_CONFIGURED': return 'Online payment is not set up yet. Please choose Cash on Delivery or contact us.';
    default: return 'Something went wrong. Please try again.';
  }
}
