import Link from "next/link";
import PolicyPage, { PolicyContact } from "@/components/shop/PolicyPage";

// TODO(Amigos): the return window, refund times and warranty terms are
// defaults awaiting the client's confirmation.

export const metadata = {
  title: "Returns & Refunds",
  description:
    "Returns, replacements, cancellations, refunds and warranty for instruments bought from Amigos Global Solutions.",
};

export default function ReturnsPage() {
  return (
    <PolicyPage
      title="Returns & Refunds"
      intro="When you can return or replace an instrument, how to cancel an order, and how refunds and warranty work."
      updated="5 December 2026"
      path="/returns"
    >
      <h2>Damaged, defective or wrong items</h2>
      <p>
        Every instrument is checked before dispatch. If your order arrives
        damaged, does not work on first use, has missing parts, or is not the
        product you ordered, we will replace it or refund you in full.
      </p>
      <p>To make a claim:</p>
      <ol>
        <li>
          Contact us within 48 hours of delivery with your order number (for
          example AMG123456).
        </li>
        <li>
          Send photographs of the product, the packaging and the shipping label,
          and the unboxing video if you recorded one. For a fault, a short
          description or video of the problem helps.
        </li>
        <li>
          Keep the product with all its accessories, manuals and original
          packaging until the claim is settled.
        </li>
      </ol>
      <p>
        We may ask the manufacturer&apos;s service team to inspect the product.
        Once the claim is approved, we arrange the pickup at our cost and send a
        replacement, or refund you if a replacement is not available.
      </p>

      <h2>Items we cannot take back</h2>
      <p>
        Test and measurement instruments are precision equipment, so we do not
        accept returns because you changed your mind or ordered the wrong model.
        Please <Link href="/contact">ask our team</Link> before ordering if you
        are not sure a product suits your application. We also cannot accept
        returns of:
      </p>
      <ul>
        <li>
          Products that have been used, installed, modified, or damaged by
          misuse after delivery.
        </li>
        <li>
          Products returned without their original packaging, accessories,
          manuals or serial-number labels.
        </li>
        <li>
          Software licences and option keys once they have been activated.
        </li>
        <li>
          Instruments configured, calibrated or procured specially for your
          order.
        </li>
      </ul>

      <h2>Cancelling an order</h2>
      <ul>
        <li>
          An order that has not been paid for is not confirmed, and it lapses on
          its own.
        </li>
        <li>
          You can cancel a paid order before it is dispatched by contacting us
          with your order number. We will refund the full amount.
        </li>
        <li>
          Once an order has been dispatched it cannot be cancelled. If it
          arrives damaged or defective, the claim process above applies.
        </li>
        <li>
          We may cancel an order if the product becomes unavailable, if there is
          an obvious error in the listed price, or if we cannot deliver to your
          address. In that case we refund the full amount.
        </li>
      </ul>

      <h2>Refunds</h2>
      <p>
        Approved refunds are made to the original payment method (UPI, card, net
        banking or wallet) within 5–7 working days of approval. Your bank may
        take a few more days to show the amount in your account. We will send
        you a confirmation when the refund is made.
      </p>
      <p>
        If your order used a coupon, the refund is the amount you actually paid
        for the items, after the discount.
      </p>

      <h2>Warranty</h2>
      <p>
        Instruments carry the manufacturer&apos;s warranty, for the period
        stated on the product page or in the product documentation. Warranty
        covers manufacturing defects. It does not cover damage from accidents,
        misuse, incorrect power supply, unauthorised repair, or normal wear of
        consumables such as probes, leads and batteries.
      </p>
      <p>
        For a warranty claim, contact us with your order number and the
        instrument&apos;s serial number. As the distributor, we coordinate the
        repair or replacement with the manufacturer&apos;s service centre.
      </p>

      <h2>Contact us</h2>
      <PolicyContact />
    </PolicyPage>
  );
}
