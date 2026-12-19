import { Link } from "react-router-dom";
import { ShieldCheck, LockKeyhole, Database, CreditCard, Mail, Globe, UserCheck, FileText, ArrowLeft } from "lucide-react";

const sections = [
  {
    icon: UserCheck,
    title: "1. Introduction",
    content: (
      <p>
        Torque Titan Spare Parts ("Torque Titan", "we", "our" or "us")
        respects your privacy and is committed to protecting the personal
        information of customers and visitors who use our website and services.
        This Privacy Policy explains how we collect, use, store, disclose and
        protect your personal information when you access our website, create
        an account, browse spare parts, place orders, make payments or interact
        with our services.
      </p>
    ),
  },
  {
    icon: Database,
    title: "2. Information We Collect",
    content: (
      <>
        <h3 className="font-semibold text-gray-800">Personal and Account Information</h3>
        <ul>
          <li>Name and email address.</li>
          <li>Account credentials and authentication information.</li>
          <li>Information provided during registration and account management.</li>
          <li>Information associated with Google sign-in when you choose to use it.</li>
        </ul>

        <h3 className="mt-5 font-semibold text-gray-800">Contact and Delivery Information</h3>
        <ul>
          <li>Telephone number and delivery address.</li>
          <li>Country and other information necessary to process and deliver orders.</li>
        </ul>

        <h3 className="mt-5 font-semibold text-gray-800">Order and Transaction Information</h3>
        <ul>
          <li>Products purchased, quantities, prices and order history.</li>
          <li>Payment references and transaction status.</li>
          <li>Order cancellations and delivery information.</li>
        </ul>

        <h3 className="mt-5 font-semibold text-gray-800">Device and Technical Information</h3>
        <ul>
          <li>IP address and browser information where available.</li>
          <li>Device identifiers used for account security.</li>
          <li>Login activity and new-device login information.</li>
        </ul>

        <h3 className="mt-5 font-semibold text-gray-800">Reviews and User Interactions</h3>
        <ul>
          <li>Product reviews, comments, likes and dislikes.</li>
          <li>Cart information and shopping activity.</li>
        </ul>
      </>
    ),
  },
  {
    icon: FileText,
    title: "3. How We Use Your Information",
    content: (
      <>
        <p>We use collected information to:</p>
        <ul>
          <li>Create and manage customer accounts.</li>
          <li>Authenticate users and support Google sign-in.</li>
          <li>Process purchases, payments and order cancellations.</li>
          <li>Arrange order fulfilment and delivery.</li>
          <li>Send order confirmations and transactional emails.</li>
          <li>Notify users about order status changes.</li>
          <li>Detect suspicious login activity and send new-device alerts.</li>
          <li>Manage product reviews and customer interactions.</li>
          <li>Provide multilingual content and automated translations.</li>
          <li>Maintain shopping carts and improve the shopping experience.</li>
          <li>Maintain website security and prevent fraud.</li>
          <li>Meet applicable legal and regulatory obligations.</li>
        </ul>
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "4. Google Sign-In and Authentication",
    content: (
      <p>
        Torque Titan supports Google authentication as an alternative to
        registering with an email address and password. When you choose Google
        Sign-In, we receive information made available through Google's
        authentication service, such as your email address and basic profile
        information. We use this information to authenticate you and associate
        your Google account with your Torque Titan account. Google
        authentication is subject to Google's own privacy policies and terms.
      </p>
    ),
  },
  {
    icon: CreditCard,
    title: "5. Payments and Financial Information",
    content: (
      <p>
        Torque Titan supports payment services that may include Stripe,
        PayPal and Paystack, including supported mobile-money payment methods.
        Payments are processed through the relevant payment providers. We may
        receive transaction references, payment confirmations, payment status
        and other information necessary to associate a payment with an order.
        We do not intend to store complete payment card details on our own
        application servers. Payment providers handle sensitive payment
        information according to their respective security and privacy
        practices.
      </p>
    ),
  },
  {
    icon: Mail,
    title: "6. Email Communications and Notifications",
    content: (
      <>
        <p>We may send communications relating to:</p>
        <ul>
          <li>Account verification and security messages.</li>
          <li>Password-related communications.</li>
          <li>New-device login alerts.</li>
          <li>Order confirmations and cancellations.</li>
          <li>Order status updates.</li>
        </ul>
        <p className="mt-3">
          We may use Brevo as an email delivery provider. Automated background
          processing may be used to manage email and notification tasks.
        </p>
      </>
    ),
  },
  {
    icon: LockKeyhole,
    title: "7. Cookies and Browser Storage",
    content: (
      <>
        <p>
          Our website may use cookies, local storage and session-related
          technologies to support application functionality.
        </p>
        <ul>
          <li>Maintain shopping cart information.</li>
          <li>Remember certain user preferences.</li>
          <li>Support authentication and application sessions.</li>
          <li>Track notification states.</li>
          <li>Improve website performance and usability.</li>
        </ul>
        <p>
          You can manage or clear browser storage through your browser settings.
          Disabling certain storage mechanisms may affect website functionality.
        </p>
      </>
    ),
  },
  {
    icon: Globe,
    title: "8. Third-Party Services and Data Sharing",
    content: (
      <>
        <p>We may use trusted third-party providers to operate Torque Titan:</p>
        <ul>
          <li><strong>Render:</strong> Application hosting and deployment.</li>
          <li><strong>Cloudflare R2:</strong> Product image and file storage.</li>
          <li><strong>Redis:</strong> Caching and background task infrastructure.</li>
          <li><strong>Celery:</strong> Background processing of emails and translations.</li>
          <li><strong>Brevo:</strong> Transactional email delivery.</li>
          <li><strong>Google:</strong> Authentication services.</li>
          <li><strong>Stripe, PayPal and Paystack:</strong> Payment processing.</li>
          <li><strong>Translation services:</strong> Automated translation of supported content.</li>
        </ul>
        <p>
          These providers may process information necessary to perform their
          respective services. We do not sell customers' personal information
          to third parties.
        </p>
        <p>
          We may also disclose information when required by applicable law,
          to respond to lawful requests, protect our rights or prevent fraud
          and security threats.
        </p>
      </>
    ),
  },
  {
    icon: Globe,
    title: "9. Automated Translations and Multilingual Support",
    content: (
      <p>
        Torque Titan supports multiple languages to improve accessibility.
        Some product descriptions, reviews and other supported content may
        be processed through automated translation services. Where applicable,
        translation processing may involve sending relevant text to a
        translation service provider. Automated translations may not always
        be completely accurate.
      </p>
    ),
  },
  {
    icon: LockKeyhole,
    title: "10. Data Storage and Security",
    content: (
      <>
        <p>
          We take reasonable technical and organizational measures to protect
          personal information against unauthorized access, alteration,
          disclosure, loss or destruction. These measures may include:
        </p>
        <ul>
          <li>Secure authentication and password protection.</li>
          <li>Encrypted connections using HTTPS.</li>
          <li>Access controls and role-based permissions.</li>
          <li>Secure handling of authentication tokens.</li>
          <li>Monitoring login activity and device-related security notifications.</li>
          <li>Protected database and file storage.</li>
        </ul>
        <p>
          No internet transmission or electronic storage system can be
          guaranteed to be completely secure.
        </p>
      </>
    ),
  },
  {
    icon: Database,
    title: "11. Data Retention",
    content: (
      <p>
        We retain personal information for as long as reasonably necessary to
        maintain customer accounts, process orders, provide customer support,
        meet legal requirements, resolve disputes and protect our services.
        When information is no longer required, we take reasonable steps to
        delete it or anonymize it, subject to applicable legal obligations
        and legitimate operational requirements.
      </p>
    ),
  },
  {
    icon: UserCheck,
    title: "12. Your Privacy Rights",
    content: (
      <>
        <p>
          Subject to applicable laws, including the Kenya Data Protection Act,
          2019, you may have the right to:
        </p>
        <ul>
          <li>Request access to personal information we hold about you.</li>
          <li>Request correction of inaccurate or incomplete information.</li>
          <li>Request deletion where legally applicable.</li>
          <li>Object to or request restriction of certain processing activities.</li>
          <li>Withdraw consent where processing is based on consent.</li>
          <li>Request information about how your personal information is used.</li>
          <li>Lodge a complaint with the relevant data protection authority.</li>
        </ul>
        <p>
          To exercise applicable rights, contact us using the details below.
        </p>
      </>
    ),
  },
  {
    icon: Globe,
    title: "13. International Data Transfers",
    content: (
      <p>
        Some of our service providers may process or store information on
        infrastructure located outside Kenya. Where personal information is
        transferred internationally, we will take reasonable steps to ensure
        that applicable data protection requirements are respected and
        appropriate safeguards are applied.
      </p>
    ),
  },
  {
    icon: UserCheck,
    title: "14. Children's Privacy",
    content: (
      <p>
        Torque Titan is not intentionally designed to collect personal
        information from children without the necessary legal authorization
        or parental involvement. If we become aware that personal information
        has been collected from a child in circumstances where it should not
        have been collected, we will take appropriate steps to address the
        situation.
      </p>
    ),
  },
  {
    icon: Globe,
    title: "15. External Websites and Services",
    content: (
      <p>
        Our website may contain links to third-party websites and services,
        including payment providers and authentication services. We are not
        responsible for the privacy practices, content or security of external
        websites. We encourage users to review the privacy policies of
        third-party services before providing personal information to them.
      </p>
    ),
  },
  {
    icon: FileText,
    title: "16. Changes to This Privacy Policy",
    content: (
      <p>
        We may update this Privacy Policy periodically to reflect changes in
        our services, technology, legal obligations or privacy practices.
        Updated versions will be published on this page with a revised
        effective date. We encourage users to review this page periodically.
      </p>
    ),
  },
  {
    icon: Mail,
    title: "17. Contact Us",
    content: (
      <>
        <p>
          If you have questions, concerns or requests regarding this Privacy
          Policy or the handling of your personal information, please contact us:
        </p>
        <p className="mt-3">
          <strong>Business:</strong> Torque Titan Spare Parts
          <br />
          <strong>Website:</strong>{" "}
          <a
            href="https://torque-titan-spare-parts-001.onrender.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Torque Titan Spare Parts
          </a>
          <br />
          <strong>Privacy contact email:</strong> [Insert your official business support email]
        </p>
      </>
    ),
  },
];

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-700">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Torque Titan Spare Parts"
              className="h-10 w-auto object-contain"
            />
            <span className="text-lg font-bold tracking-tight text-gray-900">
              Torque Titan
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-2xl bg-slate-900 px-6 py-10 text-white shadow-sm sm:px-10">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
            <ShieldCheck size={27} />
          </div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-300">
            Your Privacy Matters
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Learn how Torque Titan Spare Parts collects, uses, protects and
            manages your personal information when you use our services.
          </p>
          <p className="mt-5 text-sm text-slate-400">
            Effective date: 19 December 2026
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm leading-7 text-blue-900">
          We value your trust. This policy explains the information we
          collect, why we collect it, the services that help us operate and
          the privacy rights available to you.
        </div>

        <div className="space-y-5">
          {sections.map(({ icon: Icon, title, content }) => (
            <section
              key={title}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon size={21} />
                </div>
                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                  {title}
                </h2>
              </div>

              <div className="space-y-4 text-sm leading-7 text-gray-600 sm:text-base [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2 [&_strong]:font-semibold [&_strong]:text-gray-800 [&_h3]:text-base">
                {content}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-xl bg-slate-900 px-6 py-8 text-center text-white">
          <h2 className="text-xl font-bold">Torque Titan Spare Parts</h2>
          <p className="mt-2 text-sm text-slate-300">
            Reliable spare parts. A smarter shopping experience.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Return to Homepage
            <ArrowLeft size={16} className="rotate-180" />
          </Link>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPolicy;
