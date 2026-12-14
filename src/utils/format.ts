/**
 * Currency and locale formatting utilities for A.H Care (Pakistan)
 */
export const formatPrice = (amount: number): string => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return 'Rs. 0';
  }
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
};

export const WHATSAPP_NUMBER = '03203969419';
export const WHATSAPP_INTL_NUMBER = '923203969419';
export const WHATSAPP_PHONE_RAW = '923203969419';
export const WHATSAPP_DISPLAY = '0320-3969419';
export const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_INTL_NUMBER}`;
