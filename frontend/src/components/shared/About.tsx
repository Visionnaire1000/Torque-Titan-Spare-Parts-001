import { Link } from "react-router-dom";
import { ArrowLeft, CarFront, ShieldCheck, ShoppingBag, Users, Globe, Target, Wrench } from "lucide-react";

const features = [
  {
    icon: ShoppingBag,
    title: "Convenient Shopping",
    description:
      "Browse automotive spare parts, explore product details, and place orders through our online platform.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Transactions",
    description:
      "We integrate trusted payment providers to support convenient and secure payment processing.",
  },
  {
    icon: Wrench,
    title: "Automotive Solutions",
    description:
      "Our platform helps customers find spare parts for their automotive needs.",
  },
  {
    icon: Globe,
    title: "Multilingual Experience",
    description:
      "Our multilingual platform makes product information and shopping more accessible to customers.",
  },
];

export default function AboutUs() {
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

      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 px-4 py-20 text-white sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <CarFront size={34} />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">
            About Us
          </p>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Welcome to Torque Titan Spare Parts
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300">
            Your online destination for discovering and purchasing
            automotive spare parts. We aim to make the spare parts
            shopping experience convenient, accessible, and reliable.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
              Who We Are
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
              Making Automotive Spare Parts Shopping Easier
            </h2>

            <div className="mt-6 space-y-4 text-sm leading-8 text-gray-600">
              <p>
                Torque Titan Spare Parts is an online automotive
                spare parts platform designed to connect customers
                with the products they need.
              </p>

              <p>
                Through our platform, customers can explore available
                spare parts, review product information, manage their
                shopping carts, place orders, and track order progress.
              </p>

              <p>
                We bring together modern ecommerce technology,
                convenient payment options, and real-time platform
                updates to create a streamlined shopping experience.
              </p>
            </div>
          </div>

          <div className="flex min-h-80 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-950 to-slate-800 p-10">
            <div className="text-center">
              <img
                src="/logo.png"
                alt="Torque Titan Spare Parts logo"
                className="mx-auto mb-6 max-h-40 max-w-full object-contain"
              />
              <h3 className="text-2xl font-bold text-white">
                Torque Titan
              </h3>
              <p className="mt-2 text-sm tracking-[0.2em] text-blue-200">
                SPARE PARTS
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
              What We Offer
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
              A Modern Spare Parts Shopping Experience
            </h2>
            <p className="mt-4 text-sm leading-7 text-gray-600">
              Our platform combines useful ecommerce features to
              simplify the process of finding and purchasing
              automotive spare parts.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-gray-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                    <Icon size={24} />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Target size={25} />
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Our Mission
            </h2>

            <p className="mt-4 text-sm leading-8 text-gray-600">
              To provide a convenient digital platform where customers
              can discover automotive spare parts, access useful product
              information, and manage their purchases with ease.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Users size={25} />
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Our Commitment
            </h2>

            <p className="mt-4 text-sm leading-8 text-gray-600">
              We aim to continuously improve our platform, provide
              accessible shopping tools, and make the customer
              experience straightforward and dependable.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-blue-950 to-slate-900 px-4 py-16 text-center text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-extrabold">
            Explore Torque Titan
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-300">
            Discover our available automotive spare parts and
            experience convenient online shopping.
          </p>

          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Explore Products
            <ArrowLeft className="rotate-180" size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
