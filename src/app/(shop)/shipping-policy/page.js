import Link from "next/link";
import PolicyPage, { PolicyContact } from "@/components/shop/PolicyPage";
import { site } from "@/config/site";

// TODO(Amigos): dispatch and delivery times are defaults awaiting the client's
// confirmation.

export const metadata = {
  title: "Shipping Policy",
  description:
    "How Amigos Global Solutions ships test and measurement instruments across India: dispatch times, charges, tracking and damaged deliveries.",
};

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

export default function ShippingPolicyPage() {
  const fee = site.shippingFeeInr;
  const threshold = site.freeShippingThresholdInr;
  return (
    <PolicyPage
      title="Shipping Policy"
      intro="How and when your instruments reach you, from our office in Ambala City to anywhere in India."
      updated="5 December 2026"
      path="/shipping-policy"
    >
      <h2>Where we deliver</h2>
      <p>
        We ship orders to addresses across India through reputed courier and
        logistics partners. We do not ship outside India at present. For export
        enquiries, please <Link href="/contact">contact us</Link>.
      </p>

      <h2>Shipping charges</h2>
      {fee > 0 ? (
        <p>
          A shipping charge of {inr(fee)} (including GST) is added to each order
          {threshold > 0 &&
            `, and orders of ${inr(threshold)} or more ship free`}
          . The exact charge is shown in your cart and at checkout before you
          pay.
        </p>
      ) : (
        <p>
          Shipping is currently free on all orders. Any shipping charge, if
          introduced in future, will always be shown in your cart and at
          checkout before you pay.
        </p>
      )}

      <h2>Dispatch time</h2>
      <p>
        Orders for products in stock are usually dispatched within 2–4 working
        days of successful payment. Working days are Monday to Saturday,
        excluding public holidays.
      </p>
      <p>
        Some instruments, configurations and accessories are procured from the
        manufacturer to order. If an item in your order needs longer, we will
        contact you with an expected date before dispatch, and you may cancel
        the order for a full refund if the date does not suit you.
      </p>

      <h2>Delivery time</h2>
      <p>
        After dispatch, delivery usually takes 3–7 working days depending on
        your location. Remote areas may take longer. Delivery times are
        estimates given by our courier partners and may be affected by events
        outside our control, such as weather, strikes or restrictions.
      </p>

      <h2>Tracking your order</h2>
      <p>
        You can see the status of every order in{" "}
        <Link href="/account">My Account</Link>. Once your order is dispatched
        we will share the courier name and tracking number with you.
      </p>

      <h2>Receiving your order</h2>
      <ul>
        <li>
          Please check that the package is sealed and undamaged before accepting
          it. If it is visibly damaged or tampered with, note this on the
          courier&apos;s delivery receipt, or refuse the delivery.
        </li>
        <li>
          We recommend recording a video while opening the package, as it helps
          us resolve any claim quickly.
        </li>
        <li>
          Report any damage, missing item or wrong item within 48 hours of
          delivery, with photographs, as described in our{" "}
          <Link href="/returns">Returns &amp; Refunds Policy</Link>.
        </li>
      </ul>

      <h2>Invoices</h2>
      <p>
        Every order comes with a GST tax invoice from {site.legalName}. If you
        enter your company&apos;s GSTIN at checkout, it appears on the invoice
        so that you can claim input tax credit.
      </p>

      <h2>Incorrect addresses and failed delivery</h2>
      <p>
        Please check your delivery address, PIN code and phone number at
        checkout. If a parcel is returned to us because the address was
        incorrect or nobody was available to receive it after repeated attempts,
        we will contact you to arrange re-delivery. Re-delivery charges may
        apply.
      </p>

      <h2>Contact us</h2>
      <PolicyContact />
    </PolicyPage>
  );
}
