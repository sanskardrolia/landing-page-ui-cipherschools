import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { PLAN_SLUGS } from '../pages/PremiumPage';
import { useCheckout } from './checkoutContext';

/* Old /premium/checkout/:slug links: open the pop-up for that plan on /premium */
const CheckoutRedirect = () => {
  const { planSlug } = useParams();
  const { openCheckout } = useCheckout();
  const planId = Object.keys(PLAN_SLUGS).find((k) => PLAN_SLUGS[k] === planSlug);
  useEffect(() => { if (planId) openCheckout(planId); }, [planId, openCheckout]);
  return <Navigate to="/premium" replace />;
};

export default CheckoutRedirect;
