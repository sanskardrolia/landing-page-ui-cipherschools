import { createContext, useContext } from 'react';

/* openCheckout(planId, { upgradeFrom? }) opens the checkout pop-up from anywhere */
export const CheckoutContext = createContext({ openCheckout: () => {} });
export const useCheckout = () => useContext(CheckoutContext);
