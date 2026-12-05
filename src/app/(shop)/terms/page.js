import Link from "next/link";
import PolicyPage, { PolicyContact } from "@/components/shop/PolicyPage";
import { site } from "@/config/site";

export const metadata = {
  title: "Terms & Conditions",
  description:
    "The terms for using the Amigos Global Solutions website and buying test and measurement instruments from us.",
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      intro="The terms that apply when you use our website and buy from us. Please read them before placing an order."
      updated="5 December 2026"
      path="/terms"
    >
      <h2>About us</h2>
      <p>
        This website is owned and run by {site.legalName}, a company registered
        in India with its office at {site.address.line1}, {site.address.city},{" "}
        {site.address.state} – {site.address.pincode}
        {site.gstin && ` (GSTIN ${site.gstin})`}. By using this website or
        placing an order, you agree to these terms, together with our{" "}
        <Link href="/shipping-policy">Shipping Policy</Link>,{" "}
        <Link href="/returns">Returns &amp; Refunds Policy</Link> and{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>Your account</h2>
      <p>
        You need an account to place an order. Please give accurate details and
        keep your password private; you are responsible for orders placed from
        your account. If you think someone else has used your account, contact
        us at once.
      </p>

      <h2>Products and information</h2>
      <p>
        We take care to describe our products accurately. Specifications, images
        and documents come from the manufacturers and may change without notice;
        product images are for illustration and the delivered item may differ
        slightly in appearance. Please check that a product suits your
        application before ordering, or{" "}
        <Link href="/contact">ask our team</Link> for advice.
      </p>

      <h2>Prices and taxes</h2>
      <ul>
        <li>
          All prices are in Indian Rupees and include GST. The GST amount (CGST
          and SGST for delivery in Haryana, IGST for other states) is shown at
          checkout and on your invoice.
        </li>
        <li>
          Prices may change without notice. The price that applies is the one
          shown at checkout when you place the order.
        </li>
        <li>
          If a product is listed at an obviously wrong price because of an
          error, we may cancel the order and refund any amount paid.
        </li>
        <li>
          Coupons are subject to their own conditions, cannot be exchanged for
          cash, and only one coupon can be used per order.
        </li>
      </ul>

      <h2>Orders and payment</h2>
      <ul>
        <li>
          Your order is confirmed only once payment is received in full. An
          unpaid order is held for 30 minutes and then lapses.
        </li>
        <li>
          Payment is taken securely by our payment partner, Razorpay, by UPI,
          card, net banking or wallet.
        </li>
        <li>
          Stock is reserved for you when your payment is received. In the rare
          case that an item is no longer available, we will offer you a later
          delivery date or a full refund.
        </li>
        <li>
          For bulk, institutional or quotation-based purchases, the terms in our
          written quotation apply alongside these terms.
        </li>
      </ul>

      <h2>Delivery, returns and warranty</h2>
      <p>
        Delivery is covered by our{" "}
        <Link href="/shipping-policy">Shipping Policy</Link>. Cancellations,
        returns, refunds and warranty are covered by our{" "}
        <Link href="/returns">Returns &amp; Refunds Policy</Link>. Ownership of
        and risk in the products pass to you on delivery.
      </p>

      <h2>Using our website</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use the website for any unlawful purpose;</li>
        <li>
          try to gain unauthorised access to the website, other accounts or our
          systems, or interfere with how the website works;
        </li>
        <li>
          copy, scrape or republish the website&apos;s content in bulk without
          our written permission;
        </li>
        <li>send false enquiries or orders.</li>
      </ul>
      <p>
        We may suspend an account or refuse an order if these terms are broken.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The content of this website, including its text, design and logo,
        belongs to {site.legalName} or is used with permission. Product names,
        brand names and logos belong to their respective manufacturers and are
        used to identify their products.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by law, our liability for any order is limited
        to the amount you paid for it. We are not liable for indirect losses,
        such as loss of business, profit or data, arising from the use of a
        product or of this website. Nothing in these terms limits your rights
        under the Consumer Protection Act, 2019.
      </p>

      <h2>Events outside our control</h2>
      <p>
        We are not responsible for delays or failures caused by events outside
        our reasonable control, such as natural disasters, strikes, transport
        disruption or government action.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of India. Any dispute will be
        subject to the courts at Ambala, Haryana, without affecting any right
        you have to approach a consumer commission under the Consumer Protection
        Act, 2019.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        We may update these terms from time to time. The terms in force when you
        place an order apply to that order.
      </p>

      <h2>Contact and grievances</h2>
      <p>
        For any question or complaint, contact our Grievance Officer, Mr. Sushil
        Bansal (Director). We acknowledge complaints within 48 hours and aim to
        resolve them within one month.
      </p>
      <PolicyContact />
    </PolicyPage>
  );
}
