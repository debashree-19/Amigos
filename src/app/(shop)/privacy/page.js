import Link from "next/link";
import PolicyPage, { PolicyContact } from "@/components/shop/PolicyPage";
import { site } from "@/config/site";

// Written for the Digital Personal Data Protection Act, 2023 and the IT Act,
// 2000. TODO(Amigos): confirm the Grievance Officer's name.

export const metadata = {
  title: "Privacy Policy",
  description:
    "What personal data Amigos Global Solutions collects, why, who it is shared with, and your rights under Indian law.",
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      intro="What personal data we collect when you use our website, why we need it, and how you can control it."
      updated="5 December 2026"
      path="/privacy"
    >
      <p>
        This website is run by {site.legalName} (&quot;Amigos&quot;,
        &quot;we&quot;, &quot;us&quot;). We collect only the data we need to
        sell and support our products, and we never sell your personal data.
        This policy is published under the Information Technology Act, 2000 and
        the Digital Personal Data Protection Act, 2023.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your account:</strong> your name, email address, phone number
          and password. Passwords are stored only in encrypted (hashed) form and
          nobody at Amigos can read them.
        </li>
        <li>
          <strong>Your orders:</strong> delivery address, phone number, the
          products you buy, and your company name and GSTIN if you provide them
          for a GST invoice.
        </li>
        <li>
          <strong>Your enquiries:</strong> the name, company, email, phone
          number and message you send us through the Contact Us form or a
          quotation request.
        </li>
        <li>
          <strong>Payments:</strong> payments are processed by our payment
          partner, Razorpay. Your card, UPI or bank details are entered on
          Razorpay&apos;s secure page and are never stored on our servers. We
          receive only the payment status and a reference number.
        </li>
        <li>
          <strong>Technical data:</strong> your IP address, used briefly to
          protect our forms and checkout from abuse, and standard server logs.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To create and secure your account.</li>
        <li>
          To process, invoice, ship and support your orders, including warranty
          and returns.
        </li>
        <li>To reply to your enquiries and send quotations.</li>
        <li>
          To meet our legal duties, such as keeping GST and accounting records.
        </li>
        <li>To prevent fraud and misuse of our website.</li>
      </ul>
      <p>
        We do not send you marketing messages unless you have asked us to, and
        you can ask us to stop at any time.
      </p>

      <h2>Cookies and browser storage</h2>
      <p>
        We use a cookie to keep you signed in. Your cart and your product
        comparison list are saved in your own browser so that they are not lost
        between visits; they are not sent to us until you check out. We do not
        use advertising cookies.
      </p>

      <h2>Who we share it with</h2>
      <p>We share personal data only as needed to run our service:</p>
      <ul>
        <li>Razorpay, to take your payment.</li>
        <li>
          Courier and logistics partners, who receive your name, address and
          phone number to deliver your order.
        </li>
        <li>
          Manufacturers and their service centres, if needed for a warranty or
          repair claim.
        </li>
        <li>
          Service providers who host our website, database and images, under
          their own confidentiality and security terms.
        </li>
        <li>
          Government authorities, where the law requires it (for example, tax
          authorities).
        </li>
      </ul>
      <p>
        Some of these providers may store data on servers outside India, with
        safeguards in line with Indian law.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your account data while your account is open. Order and invoice
        records are kept for as long as tax and accounting laws require
        (currently up to 8 years). Enquiries are kept for as long as they are
        needed to answer and follow them up.
      </p>

      <h2>How we protect it</h2>
      <p>
        Our website uses an encrypted (HTTPS) connection, passwords are hashed,
        and access to customer data is limited to staff who need it. No system
        is completely secure, but we take reasonable steps to protect your data
        and will inform you and the authorities of a breach as the law requires.
      </p>

      <h2>Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>tell you what personal data we hold about you;</li>
        <li>correct or update it;</li>
        <li>
          delete it, except records we must keep by law (such as invoices);
        </li>
        <li>withdraw a consent you have given.</li>
      </ul>
      <p>
        You can see your orders and details in{" "}
        <Link href="/account">My Account</Link>. For any other request, write to
        the Grievance Officer below. We will respond within 30 days.
      </p>

      <h2>Children</h2>
      <p>
        Our website is meant for adults and businesses. We do not knowingly
        collect data from anyone under 18.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The date at the top shows
        when it last changed.
      </p>

      <h2>Grievance Officer</h2>
      <p>
        If you have a concern about your personal data, please contact our
        Grievance Officer, Mr. Sushil Bansal, at the details below.
      </p>
      <PolicyContact />
    </PolicyPage>
  );
}
