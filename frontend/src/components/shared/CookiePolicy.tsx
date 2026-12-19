import { Link } from "react-router-dom";
import { ArrowLeft, Cookie, ShieldCheck, Settings, LockKeyhole, Database, Globe, Info } from "lucide-react";

const sections = [
  {
    title: "1. Introduction",
    icon: Cookie,
    content: (
      <>
        <p>
          This Cookie Policy explains how Torque Titan Spare Parts uses
          cookies and similar browser storage technologies when you visit
          or use our website.
        </p>
        <p>
          These technologies help our platform operate, remember certain
          preferences, support account functionality, and improve the
          shopping experience.
        </p>
      </>
    ),
  },
  {
    title: "2. What Are Cookies?",
    icon: Info,
    content: (
      <>
        <p>
          Cookies are small text files stored by your browser when you
          visit a website. They allow websites to recognize a browser,
          maintain certain information, and support different features.
        </p>
        <p>
          Similar technologies include browser local storage and session
          storage, which can store information on your device.
        </p>
      </>
    ),
  },
  {
    title: "3. How We Use Cookies and Browser Storage",
    icon: Settings,
    content: (
      <>
        <p>Our platform may use cookies and browser storage for:</p>
        <ul>
          <li>
            <strong>Authentication:</strong> Supporting secure sign-in,
            account sessions, and authentication-related functionality.
          </li>
          <li>
            <strong>Security:</strong> Supporting security measures and
            helping protect accounts and transactions.
          </li>
          <li>
            <strong>Website functionality:</strong> Supporting essential
            features and improving the operation of our platform.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "4. Types of Cookies",
    icon: Database,
    content: (
      <>
        <h3 className="font-semibold text-gray-800">
          Essential cookies and storage
        </h3>
        <p>
          These technologies support core website functionality,
          including authentication, security, and shopping-related
          features. Some features may not work correctly without them.
        </p>

        <h3 className="font-semibold text-gray-800">
          Preference technologies
        </h3>
        <p>
          These technologies may remember settings such as language
          preferences to make future visits more convenient.
        </p>

        <h3 className="font-semibold text-gray-800">
          Analytics technologies
        </h3>
        <p>
          If analytics tools are enabled, they may help us understand
          how visitors interact with our website and identify areas
          for improvement.
        </p>

        <h3 className="font-semibold text-gray-800">
          Third-party technologies
        </h3>
        <p>
          Certain third-party services, including authentication and
          payment providers, may use their own cookies or similar
          technologies when their services are used.
        </p>
      </>
    ),
  },
  {
    title: "5. Local Storage and Session Storage",
    icon: LockKeyhole,
    content: (
      <>
        <p>
          In addition to cookies, Torque Titan Spare Parts may use
          browser local storage and session storage to support website
          functionality.
        </p>
        <p>Depending on the features you use, this may include:</p>
        <ul>
          <li>Selected language preferences.</li>
          <li>Temporary application and interface state.</li>
          <li>Order-related interface information.</li>
          <li>Notification and preference information.</li>
        </ul>
        <p>
          Browser storage is managed through your browser settings.
          Clearing it may remove saved preferences or locally stored
          application information.
        </p>
      </>
    ),
  },
  {
    title: "6. Third-Party Services",
    icon: Globe,
    content: (
      <>
        <p>
          Our platform integrates with third-party services that may
          use cookies or similar technologies as part of their services.
          These may include:
        </p>
        <ul>
          <li>Google authentication services.</li>
          <li>Payment providers such as Paystack, PayPal, and Stripe.</li>
          <li>Website hosting and infrastructure providers.</li>
          <li>Other services used to provide platform functionality.</li>
        </ul>
        <p>
          These providers operate under their own privacy and cookie
          policies. We encourage you to review their policies when
          using their services.
        </p>
      </>
    ),
  },
  {
    title: "7. Managing Cookies",
    icon: Settings,
    content: (
      <>
        <p>
          Most web browsers allow you to view, block, or delete cookies
          through their settings.
        </p>
        <p>
          You can usually manage these settings through your browser's
          privacy or security controls.
        </p>
        <p>
          Please note that disabling essential cookies or clearing
          browser storage may affect sign-in, shopping cart functionality,
          saved preferences, and other website features.
        </p>
      </>
    ),
  },
  {
    title: "8. Data Protection and Privacy",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          Information collected through cookies and similar technologies
          may be treated as personal information where it identifies
          or relates to an identifiable individual.
        </p>
        <p>
          We handle personal information in accordance with our
          Privacy Policy and applicable data protection laws.
        </p>
        <p>
          Read our{" "}
          <Link
            to="/privacy-policy"
            className="font-semibold text-blue-700 hover:underline"
          >
            Privacy Policy
          </Link>{" "}
          for more information about how we collect, use, and protect
          personal information.
        </p>
      </>
    ),
  },
  {
    title: "9. Changes to This Cookie Policy",
    icon: Info,
    content: (
      <p>
        We may update this Cookie Policy when our website functionality,
        use of cookies, third-party services, or legal requirements
        change. Updated versions will be published on this page.
      </p>
    ),
  },
  {
    title: "10. Contact Us",
    icon: Info,
    content: (
      <>
        <p>
          If you have questions about this Cookie Policy or our use
          of cookies and browser storage, contact our support team.
        </p>
        <p>
          Business: <strong>Torque Titan Spare Parts</strong>
        </p>
        <p>
          Email: <strong>[Insert your official business support email]</strong>
        </p>
        <p>Location: Kenya</p>
      </>
    ),
  },
];

export default function CookiePolicy() {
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
            Home
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 px-4 py-16 text-white sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <Cookie size={32} />
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Cookie Policy
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Learn how we use cookies and browser storage to support
            website functionality, security, and your shopping experience.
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
                Your privacy matters
              </h2>
              <p className="mt-1 text-sm leading-6 text-blue-900">
                We use browser technologies to support essential
                platform features and improve your experience. You
                can manage cookies through your browser settings.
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
            More about your privacy
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Learn more about how Torque Titan Spare Parts handles
            your personal information.
          </p>

          <Link
            to="/privacy-policy"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <ShieldCheck size={17} />
            View Privacy Policy
          </Link>
        </div>
      </section>
    </main>
  );
}
