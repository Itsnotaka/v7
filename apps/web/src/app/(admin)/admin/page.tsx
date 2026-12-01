"use client";

import { Button } from "@nyte-ai/ui/button";
import { Input } from "@nyte-ai/ui/input";
import * as React from "react";

import { AdminSignatureDashboard } from "~/components/admin-signature-dashboard";
import { verifyAdmin } from "~/lib/footer-signature-actions";

export default function AdminPage() {
  const [password, setPassword] = React.useState("");
  const [authenticated, setAuthenticated] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const ok = await verifyAdmin(password);

    setLoading(false);

    if (ok) {
      setAuthenticated(true);
    } else {
      setError("Invalid password");
    }
  };

  if (authenticated) {
    return <AdminSignatureDashboard />;
  }

  return (
    <div className="mx-auto mt-20 max-w-md">
      <h1 className="mb-6 text-2xl font-semibold">Admin Login</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">
            Password
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full"
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Button
          type="submit"
          variant="solid"
          tone="primary"
          disabled={loading || !password}
          className="w-full"
        >
          {loading ? "Verifying..." : "Login"}
        </Button>
      </form>
    </div>
  );
}
