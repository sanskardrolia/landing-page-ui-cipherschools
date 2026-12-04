import { Navigate, useParams } from 'react-router-dom';

/* Old /premium/checkout/:slug links → the checkout page */
const CheckoutRedirect = () => {
  const { planSlug } = useParams();
  return <Navigate to={`/checkout?plan=${planSlug}`} replace />;
};

export default CheckoutRedirect;
