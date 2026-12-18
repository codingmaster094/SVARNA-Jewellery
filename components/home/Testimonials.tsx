import React from "react";
import { Star, Truck, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Meera Kapoor",
    city: "Mumbai",
    text: "Wore the Svarna Kundan bridal set for my sangeet and received endless compliments. The finish looks just like heirloom gold!",
  },
  {
    name: "Riya Deshmukh",
    city: "Pune",
    text: "The engraved bracelet I gifted my sister arrived in the signature velvet box. Truly thoughtful packaging and fast delivery.",
  },
  {
    name: "Aishwarya Nair",
    city: "Bengaluru",
    text: "Lightweight jhumkas that I can wear all day at work and festive dinners. My go-to store for minimal gold-plated jewellery.",
  },
];

export default function TestimonialsAndTrust() {
  return (
    <div className="space-y-16">
      {/* Testimonials */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] space-y-6">
        <div className="text-center space-y-1">
          <p className="font-script text-3xl text-accent">Love Letters</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
            Stories from Our Brides &amp; Patrons
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-2xl p-6 border border-accent/25 luxury-shadow space-y-3"
            >
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className="w-4 h-4 fill-accent text-accent"
                  />
                ))}
              </div>
              <p className="text-sm text-ink/85 leading-relaxed">
                &ldquo;{t.text}&rdquo;
              </p>
              <p className="text-xs font-semibold text-primary pt-1">
                {t.name} · <span className="text-muted font-normal">{t.city}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust Badges */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Truck,
              title: "Free Insured Delivery",
              desc: "On all orders above ₹999",
            },
            {
              icon: RotateCcw,
              title: "7-Day Easy Returns",
              desc: "Hassle-free exchange & refund",
            },
            {
              icon: ShieldCheck,
              title: "100% Secure Payments",
              desc: "Razorpay, UPI, Cards & COD",
            },
            {
              icon: Sparkles,
              title: "Handcrafted Quality",
              desc: "Skin-safe & tarnish-resistant",
            },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="bg-white rounded-2xl p-5 border border-accent/25 flex items-center gap-3.5"
              >
                <div className="w-11 h-11 rounded-full bg-blush flex items-center justify-center shrink-0 text-primary">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-primary">{b.title}</p>
                  <p className="text-xs text-muted">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
