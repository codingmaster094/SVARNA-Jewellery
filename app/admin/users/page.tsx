"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, Search, Eye, EyeOff, Shield, X, UserPlus } from "lucide-react";

interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: "user" | "admin";
  addressesCount: number;
  ordersCount: number;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  // Admin own password change
  const [myNewPassword, setMyNewPassword] = useState("");
  const [showMyPass, setShowMyPass] = useState(false);

  // Target user password modal
  const [modalUser, setModalUser] = useState<AdminUserRow | null>(null);
  const [targetPassword, setTargetPassword] = useState("");
  const [showTargetPass, setShowTargetPass] = useState(false);

  // Create new user form
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<"user" | "admin">("user");
  const [showNewUserPass, setShowNewUserPass] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);

  const loadUsers = useCallback(async () => {
    const res = await fetch("/api/admin/users");
    const json = await res.json();
    if (json.success) setUsers(json.data.users || []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleRoleChange = async (userId: string, role: "user" | "admin") => {
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("User role updated!");
      loadUsers();
    } else {
      setMsg(json.error || "Could not update role");
    }
  };

  const handleMyPasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const meRes = await fetch("/api/auth/me");
    const meJson = await meRes.json();
    const myId = meJson.data?.user?.id;
    if (!myId) return;

    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: myId, newPassword: myNewPassword }),
    });
    const json = await res.json();
    if (res.ok) {
      setMyNewPassword("");
      setMsg("Your Admin password has been updated!");
    } else {
      setMsg(json.error || "Could not update password");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setCreatingUser(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          phone: newUserPhone,
          password: newUserPassword,
          role: newUserRole,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setMsg(`Created user ${newUserEmail} (${newUserRole})`);
        setNewUserName("");
        setNewUserEmail("");
        setNewUserPhone("");
        setNewUserPassword("");
        setNewUserRole("user");
        loadUsers();
      } else {
        setMsg(json.error || "Could not create user");
      }
    } finally {
      setCreatingUser(false);
    }
  };

  const handleUserPasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalUser) return;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: modalUser._id,
        newPassword: targetPassword,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Password updated for ${modalUser.email}`);
      setModalUser(null);
      setTargetPassword("");
    } else {
      setMsg(json.error || "Could not update password");
    }
  };

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u._id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-primary">
          Users &amp; Password Management ({filtered.length})
        </h1>
        <p className="text-sm text-muted">
          View registered user accounts, manage roles, and reset user or admin passwords.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-blush border border-accent/40 text-sm text-primary font-medium">
          {msg}
        </div>
      )}

      {/* Change My Admin Password */}
      <form
        onSubmit={handleMyPasswordUpdate}
        className="bg-white rounded-2xl p-6 border border-accent/30 flex flex-wrap items-end gap-4"
      >
        <div className="flex-1 min-w-[240px] space-y-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-accent" /> Change My Admin Password
          </label>
          <div className="relative">
            <input
              type={showMyPass ? "text" : "password"}
              required
              minLength={6}
              value={myNewPassword}
              onChange={(e) => setMyNewPassword(e.target.value)}
              placeholder="Enter new admin password (min 6 chars)"
              className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-accent/40 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowMyPass((v) => !v)}
              aria-label={showMyPass ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
            >
              {showMyPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold hover:bg-primary-dark transition"
        >
          Update Admin Password
        </button>
      </form>

      {/* Create New User */}
      <form
        onSubmit={handleCreateUser}
        className="bg-white rounded-2xl p-6 border border-accent/30 space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
          <UserPlus className="w-4 h-4 text-accent" />
          <span>Create New User Account</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            minLength={2}
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            placeholder="Full Name *"
            className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
          />
          <input
            type="email"
            required
            value={newUserEmail}
            onChange={(e) => setNewUserEmail(e.target.value)}
            placeholder="Email Address *"
            className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
          />
          <input
            type="tel"
            value={newUserPhone}
            onChange={(e) => setNewUserPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
          />
          <div className="relative">
            <input
              type={showNewUserPass ? "text" : "password"}
              required
              minLength={6}
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              placeholder="Password (min 6) *"
              className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-accent/40 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowNewUserPass((v) => !v)}
              aria-label={showNewUserPass ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
            >
              {showNewUserPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="flex gap-2">
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as "user" | "admin")}
              className="px-3 py-2.5 rounded-xl border border-accent/40 text-sm bg-white"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              disabled={creatingUser}
              className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-cream text-xs font-semibold hover:bg-primary-dark disabled:opacity-60 transition whitespace-nowrap"
            >
              {creatingUser ? "Creating..." : "Create User"}
            </button>
          </div>
        </div>
      </form>

      {/* Search */}
      <div className="relative max-w-sm">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Name, Email, or User ID..."
          className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-accent/40 text-sm"
        />
        <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-accent/25 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-blush/60 text-primary text-xs uppercase">
            <tr>
              <th className="px-4 py-3">User ID &amp; Name</th>
              <th className="px-4 py-3">Email &amp; Phone</th>
              <th className="px-4 py-3">Activity</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Password</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-accent/15">
            {filtered.map((u) => (
              <tr key={u._id} className="hover:bg-cream/40">
                <td className="px-4 py-3">
                  <p className="font-semibold text-primary">{u.name}</p>
                  <p className="text-[11px] text-muted font-mono">{u._id}</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-medium text-ink">{u.email}</p>
                  <p className="text-muted">{u.phone || "No phone"}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  <p>{u.ordersCount} order(s)</p>
                  <p>{u.addressesCount} address(es)</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      handleRoleChange(u._id, e.target.value as "user" | "admin")
                    }
                    className="px-3 py-1.5 rounded-xl border border-accent/40 text-xs font-semibold bg-white"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setModalUser(u);
                      setTargetPassword("");
                      setShowTargetPass(false);
                    }}
                    className="px-3.5 py-1.5 rounded-full border border-primary text-primary text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-blush transition"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> Set Password
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Set Password Modal */}
      {modalUser && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setModalUser(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl p-6 border border-accent/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-accent/20 pb-3">
              <h2 className="font-heading text-2xl font-bold text-primary">
                Reset Password
              </h2>
              <button
                type="button"
                onClick={() => setModalUser(null)}
                className="p-1 rounded-full hover:bg-blush"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-muted">
              Setting new password for <strong className="text-primary">{modalUser.email}</strong>
            </p>
            <form onSubmit={handleUserPasswordUpdate} className="space-y-4">
              <div className="relative">
                <input
                  type={showTargetPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={targetPassword}
                  onChange={(e) => setTargetPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-accent/40 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowTargetPass((v) => !v)}
                  aria-label={showTargetPass ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
                >
                  {showTargetPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
              >
                Save New Password
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
