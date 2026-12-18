"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { User, MapPin, Package, Heart, Trash2, Plus } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

interface Address {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export default function AccountPage() {
  const { user, refreshAuth, notify } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddrForm, setShowAddrForm] = useState(false);

  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/auth/addresses")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setName((prev) => prev || user.name);
        setPhone((prev) => prev || user.phone || "");
        setAddresses(json.data?.addresses || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    const json = await res.json();
    if (res.ok) {
      await refreshAuth();
      notify("Profile updated");
    } else {
      notify(json.error || "Update failed", "error");
    }
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const json = await res.json();
    if (res.ok) {
      setAddresses(json.data?.addresses || []);
      setShowAddrForm(false);
      setAddrForm({
        label: "Home",
        fullName: "",
        phone: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        pincode: "",
      });
      notify("Address saved");
    } else {
      notify(json.error || "Could not save address", "error");
    }
  };

  const setDefaultAddress = async (id: string) => {
    const res = await fetch("/api/auth/addresses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const json = await res.json();
    if (res.ok) {
      setAddresses(json.data?.addresses || []);
      notify("Default address updated");
    }
  };

  const deleteAddress = async (id: string) => {
    const res = await fetch(`/api/auth/addresses?id=${id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok) {
      setAddresses(json.data?.addresses || []);
      notify("Address removed", "info");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-accent/25 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
            My Svarna
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
            Account &amp; Addresses
          </h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/account/orders"
            className="px-4 py-2 rounded-full bg-white border border-accent/40 text-sm font-medium text-primary inline-flex items-center gap-1.5 hover:bg-blush"
          >
            <Package className="w-4 h-4" /> My Orders
          </Link>
          <Link
            href="/account/wishlist"
            className="px-4 py-2 rounded-full bg-white border border-accent/40 text-sm font-medium text-primary inline-flex items-center gap-1.5 hover:bg-blush"
          >
            <Heart className="w-4 h-4" /> Wishlist
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile */}
        <form
          onSubmit={updateProfile}
          className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4 h-fit"
        >
          <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
            <User className="w-5 h-5 text-accent" /> Profile Details
          </h2>
          <div>
            <label className="text-xs font-semibold text-muted">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-accent/35 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted">Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ""}
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-accent/20 bg-cream text-sm text-muted"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-accent/35 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
          >
            Save Profile
          </button>
        </form>

        {/* Addresses */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent" /> Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="text-xs font-semibold text-primary inline-flex items-center gap-1 hover:underline"
            >
              <Plus className="w-4 h-4" /> Add New
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={addAddress} className="space-y-2.5 p-4 rounded-xl bg-cream border border-accent/30">
              <input
                type="text"
                required
                placeholder="Label (Home / Office)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Recipient Full Name"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
              />
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                placeholder="10-digit Phone"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
              />
              <input
                type="text"
                placeholder="Landmark (optional)"
                value={addrForm.line2}
                onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
                />
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  placeholder="Pincode"
                  value={addrForm.pincode}
                  onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white border border-accent/35 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-full bg-primary text-cream text-xs font-semibold"
              >
                Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-sm text-muted">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="p-3.5 rounded-xl border border-accent/25 flex justify-between items-start text-xs"
                >
                  <div>
                    <p className="font-bold text-primary">
                      {addr.label} · {addr.fullName}{" "}
                      {addr.isDefault && (
                        <span className="ml-1.5 px-2 py-0.5 rounded-full bg-blush text-[10px] font-semibold">
                          Default
                        </span>
                      )}
                    </p>
                    <p className="text-muted mt-0.5">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}
                    </p>
                    <p className="text-muted">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-ink mt-1">📞 {addr.phone}</p>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr._id)}
                        className="mt-1.5 text-[11px] font-semibold text-primary hover:underline"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteAddress(addr._id)}
                    aria-label="Delete address"
                    className="text-muted hover:text-sale p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
