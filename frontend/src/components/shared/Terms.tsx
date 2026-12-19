import { Link } from "react-router-dom";
import { ArrowLeft, FileText, ShoppingCart, CreditCard, Truck, ShieldCheck, UserCheck, AlertCircle, RefreshCw,
         Mail, Package, Scale, Ban, Star, LockKeyhole } from "lucide-react";

const sections = [
  {
    title: "1. Acceptance of These Terms",
    icon: FileText,
    content: (
      <>
        <p>
          Welcome to Torque Titan Spare Parts. These Terms and Conditions
          govern your access to and use of our website, services, products,
          and online shopping platform.
        </p>
        <p>
          By accessing our website, creating an account, or placing an order,
          you agree to comply with these Terms and Conditions. If you do not
          agree, please discontinue using our services.
        </p>
      </>
    ),
  },
  {
    title: "2. Eligibility and Account Registration",
    icon: UserCheck,
    content: (
      <>
        <p>
          You must provide accurate and complete information when creating
          an account or placing an order.
        </p>
        <ul>
          <li>You are responsible for maintaining the confidentiality of your login credentials.</li>
          <li>You must notify us if you suspect unauthorized access to your account.</li>
          <li>You must not impersonate another person or provide misleading information.</li>
          <li>You are responsible for activities carried out through your account.</li>
        </ul>
        <p>
          We reserve the right to restrict or suspend accounts involved in
          fraudulent, abusive, or unauthorized activities.
        </p>
      </>
    ),
  },
  {
    title: "3. Products and Listings",
    icon: Package,
    content: (
      <>
        <p>
          Torque Titan Spare Parts provides automotive spare parts and
          related product information through its online platform.
        </p>
        <ul>
          <li>We aim to display accurate product descriptions, images, prices, and availability.</li>
          <li>Product images are provided for identification and illustration.</li>
          <li>Customers should verify vehicle compatibility before purchasing.</li>
          <li>Product availability may change without prior notice.</li>
        </ul>
        <p>
          If a product is incorrectly listed, unavailable, or contains a
          material pricing error, we reserve the right to correct the listing
          and contact affected customers.
        </p>
      </>
    ),
  },
  {
    title: "4. Pricing and Currency",
    icon: CreditCard,
    content: (
      <>
        <p>
          Product prices are displayed on the website and may be updated
          from time to time.
        </p>
        <p>
          Where currency conversion is required for payment processing,
          the final amount may differ because of exchange rates, payment
          provider fees, or other applicable charges.
        </p>
        <p>
          Any applicable delivery charges or additional fees will be
          communicated during the ordering process where applicable.
        </p>
      </>
    ),
  },
  {
    title: "5. Orders and Order Confirmation",
    icon: ShoppingCart,
    content: (
      <>
        <p>
          When you place an order, you submit a request to purchase the
          selected products.
        </p>
        <ul>
          <li>Orders are subject to product availability and payment verification.</li>
          <li>An order acknowledgement does not necessarily mean the order has been accepted.</li>
          <li>We may contact you to verify order or delivery information.</li>
          <li>We reserve the right to decline or cancel orders where reasonably necessary.</li>
        </ul>
        <p>
          Order status updates may be provided through your account and
          electronic notifications.
        </p>
      </>
    ),
  },
  {
    title: "6. Payments",
    icon: CreditCard,
    content: (
      <>
        <p>
          We support payment methods made available at checkout. These may
          include:
        </p>
        <ul>
          <li>M-PESA</li>
          <li>Airtel Money</li>
          <li>Paystack</li>
          <li>PayPal</li>
          <li>Stripe</li>
        </ul>
        <p>
          Payment availability may vary depending on location, currency,
          provider availability, and the payment method selected.
        </p>
        <p>
          Payments are processed through the relevant third-party payment
          providers. Their own terms and conditions also apply.
        </p>
        <p>
          An order may remain pending until payment has been successfully
          confirmed. Do not assume that a payment has succeeded until the
          transaction or order status confirms it.
        </p>
      </>
    ),
  },
  {
    title: "7. Order Cancellation",
    icon: Ban,
    content: (
      <>
        <p>
          Customers may request cancellation of eligible orders through
          the available account functionality.
        </p>
        <p>
          Where the platform permits buyer cancellation, the cancellation
          window is limited to one hour after the order is placed. Requests
          outside that window may not be accepted.
        </p>
        <p>
          We may cancel an order because of product unavailability, payment
          issues, suspected fraud, or other legitimate operational reasons.
        </p>
        <p>
          If payment was collected for an order that is cancelled, any
          applicable refund will be handled in accordance with our refund
          process and the relevant payment provider's procedures.
        </p>
      </>
    ),
  },
  {
    title: "8. Shipping and Delivery",
    icon: Truck,
    content: (
      <>
        <p>
          Delivery arrangements, estimated delivery times, and applicable
          charges will be communicated during the ordering process or
          through customer communications.
        </p>
        <ul>
          <li>Delivery estimates are not guaranteed unless expressly stated.</li>
          <li>Customers must provide accurate delivery addresses and contact details.</li>
          <li>Delivery may be delayed by circumstances outside our reasonable control.</li>
          <li>Customers should inspect delivered products and report concerns promptly.</li>
        </ul>
        <p>
          We are not responsible for delays caused by inaccurate delivery
          information supplied by customers.
        </p>
      </>
    ),
  },
  {
    title: "9. Returns, Refunds and Exchanges",
    icon: RefreshCw,
    content: (
      <>
        <p>
          If you receive an incorrect, damaged, or defective product,
          contact our support team with your order details and a description
          of the issue.
        </p>
        <p>
          Return, exchange, and refund requests will be assessed based on
          the circumstances of the purchase, applicable consumer protection
          laws, and any published return policy.
        </p>
        <p>
          Where a refund is approved, the processing time may depend on
          the payment method and the relevant payment provider.
        </p>
        <p>
          Nothing in these Terms excludes rights or remedies that cannot
          lawfully be excluded under applicable consumer protection laws.
        </p>
      </>
    ),
  },
  {
    title: "10. Product Compatibility and Installation",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          Customers are responsible for checking that a spare part is
          suitable for their vehicle before purchasing.
        </p>
        <ul>
          <li>Check product specifications and compatibility information.</li>
          <li>Seek professional advice where vehicle compatibility is uncertain.</li>
          <li>Use qualified technicians for installation where appropriate.</li>
        </ul>
        <p>
          Torque Titan Spare Parts is not responsible for damage resulting
          from incorrect product selection, improper installation, misuse,
          or unauthorized modification, except where liability cannot
          legally be excluded.
        </p>
      </>
    ),
  },
  {
    title: "11. Warranties and Product Quality",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          Any manufacturer warranty or product-specific warranty will be
          subject to its applicable terms.
        </p>
        <p>
          Warranty coverage, where available, may vary by product and
          manufacturer. Customers should review the warranty information
          provided with the product or contact support for clarification.
        </p>
        <p>
          These Terms do not limit any mandatory statutory warranties or
          consumer rights under applicable law.
        </p>
      </>
    ),
  },
  {
    title: "12. Reviews and User Content",
    icon: Star,
    content: (
      <>
        <p>
          Registered customers may be able to submit product reviews,
          ratings, and other permitted content.
        </p>
        <p>You agree that your submissions will not:</p>
        <ul>
          <li>Contain false, misleading, defamatory, or fraudulent information.</li>
          <li>Include abusive, threatening, discriminatory, or unlawful material.</li>
          <li>Violate another person's privacy or intellectual property rights.</li>
          <li>Contain spam, malicious links, or unauthorized advertising.</li>
        </ul>
        <p>
          We reserve the right to moderate or remove content that violates
          these Terms or applicable laws.
        </p>
      </>
    ),
  },
  {
    title: "13. Acceptable Use",
    icon: AlertCircle,
    content: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>Use the website for unlawful or fraudulent purposes.</li>
          <li>Attempt to gain unauthorized access to accounts or systems.</li>
          <li>Interfere with website operations, security, or availability.</li>
          <li>Upload malicious software or harmful content.</li>
          <li>Scrape, copy, or misuse website information without authorization.</li>
          <li>Misuse payment systems or submit fraudulent transactions.</li>
        </ul>
        <p>
          Violations may result in account restrictions, suspension,
          termination, or further action where appropriate.
        </p>
      </>
    ),
  },
  {
    title: "14. Intellectual Property",
    icon: FileText,
    content: (
      <>
        <p>
          Unless otherwise stated, the Torque Titan Spare Parts name,
          branding, website design, text, graphics, and other original
          website materials are protected by applicable intellectual
          property laws.
        </p>
        <p>
          You may not reproduce, distribute, modify, or commercially exploit
          our protected materials without prior written permission.
        </p>
        <p>
          Product names, logos, and trademarks belonging to third parties
          remain the property of their respective owners.
        </p>
      </>
    ),
  },
  {
    title: "15. Third-Party Services",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          Our platform may integrate with third-party services for
          authentication, payments, communications, hosting, storage,
          translations, and other functionality.
        </p>
        <p>
          These services operate under their own terms, policies, and
          availability conditions. We are not responsible for independent
          third-party services beyond the responsibilities imposed on us
          by applicable law.
        </p>
      </>
    ),
  },
  {
    title: "16. Limitation of Liability",
    icon: Scale,
    content: (
      <>
        <p>
          To the extent permitted by applicable law, Torque Titan Spare
          Parts will not be liable for indirect, incidental, special, or
          consequential losses arising from the use of the website or
          services.
        </p>
        <p>
          We do not guarantee uninterrupted or error-free website
          availability. Temporary interruptions may occur because of
          maintenance, technical issues, or circumstances beyond our
          reasonable control.
        </p>
        <p>
          Nothing in these Terms excludes or limits liability that cannot
          lawfully be excluded or limited, including applicable statutory
          consumer rights.
        </p>
      </>
    ),
  },
  {
    title: "17. Suspension and Termination",
    icon: Ban,
    content: (
      <>
        <p>
          We may restrict, suspend, or terminate access to an account where
          there is a reasonable basis to believe that the account has been
          used in violation of these Terms, applicable laws, or platform
          security requirements.
        </p>
        <p>
          Where appropriate, we may provide notice and an opportunity to
          resolve the issue.
        </p>
      </>
    ),
  },
  {
    title: "18. Privacy and Personal Information",
    icon: LockKeyhole,
    content: (
      <>
        <p>
          Your use of our services is also governed by our Privacy Policy,
          which explains how we collect, use, store, and protect personal
          information.
        </p>
        <p>
          Please review our{" "}
          <Link
            to="/privacy-policy"
            className="font-semibold text-blue-700 hover:underline"
          >
            Privacy Policy
          </Link>{" "}
          for further information.
        </p>
      </>
    ),
  },
  {
    title: "19. Changes to These Terms",
    icon: RefreshCw,
    content: (
      <>
        <p>
          We may update these Terms and Conditions from time to time to
          reflect changes in our services, business operations, or legal
          requirements.
        </p>
        <p>
          Updated terms will be published on this page with a revised
          effective date. Continued use of our services after changes
          become effective constitutes acceptance of the updated terms,
          to the extent permitted by law.
        </p>
      </>
    ),
  },
  {
    title: "20. Governing Law and Disputes",
    icon: Scale,
    content: (
      <>
        <p>
          These Terms are governed by the laws of Kenya, subject to
          applicable mandatory consumer protection requirements.
        </p>
        <p>
          We encourage customers to contact us first so that concerns
          can be addressed promptly. Where a dispute cannot be resolved
          informally, it may be referred to the appropriate dispute
          resolution forum or court in accordance with applicable law.
        </p>
      </>
    ),
  },
  {
    title: "21. Contact Us",
    icon: Mail,
    content: (
      <>
        <p>
          If you have questions about these Terms and Conditions,
          orders, payments, or our services, please contact our support team.
        </p>
        <p>
          Email: <strong>[Insert your official business support email]</strong>
        </p>
        <p>
          Business: Torque Titan Spare Parts
        </p>
        <p>
          Location: Kenya
        </p>
      </>
    ),
  },
];

export default function TermsAndConditions() {
  return (
    <main className="min-h-screen bg-slate-50 text-gray-800">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Torque Titan Spare Parts"
              className="h-12 w-auto object-contain"
            />
            <div>
              <p className="text-lg font-bold text-gray-900">
                Torque Titan
              </p>
              <p className="text-xs font-medium tracking-wide text-gray-500">
                SPARE PARTS
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            <span>Home</span>
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 px-4 py-16 text-white sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <FileText size={32} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Terms and Conditions
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Please read these terms carefully before using Torque Titan
            Spare Parts and placing an order through our platform.
          </p>
          <p className="mt-5 text-sm text-slate-400">
            Effective date: 19 December 2026
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={22}
              className="mt-0.5 shrink-0 text-blue-700"
            />
            <div>
              <h2 className="font-bold text-blue-950">
                Important information
              </h2>
              <p className="mt-1 text-sm leading-6 text-blue-900">
                These terms explain the rules governing purchases, payments,
                accounts, deliveries, and use of the Torque Titan Spare
                Parts platform.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <article
                key={section.title}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                      {section.title}
                    </h2>

                    <div className="mt-4 space-y-3 text-sm leading-7 text-gray-600 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2 [&_strong]:font-semibold [&_strong]:text-gray-800">
                      {section.content}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 rounded-xl border border-gray-200 bg-white p-6 text-center">
          <h2 className="text-lg font-bold text-gray-900">
            Questions about our terms?
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Contact our support team if you need clarification about
            your rights, orders, or use of our platform.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <ArrowLeft size={17} />
            Return to Homepage
          </Link>
        </div>
      </section>
    </main>
  );
}
