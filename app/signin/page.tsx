"use client";

import { useState } from "react";

type VerifyResponse =
  | { ok: true }
  | { ok: false; message: string };

export default function SignInPage() {
  const [name, setName] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [verification, setVerification] = useState<string>("Not checked");
  const [loading, setLoading] = useState<boolean>(false);

  const onVerify = async () => {
    setLoading(true);
    setVerification("Checking...");

    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });

      const data = (await res.json()) as VerifyResponse;

      if (!res.ok) {
        setVerification(data.ok ? "Error" : data.message);
        setLoading(false);
        return;
      }

      setVerification("Verified ✅");
      setLoading(false);

      // OPTIONAL: redirect after verification
      // window.location.href = "/dashboard";
    } catch {
      setVerification("Network error. Try again.");
      setLoading(false);
    }
  };

  const disabled = loading || !name.trim() || !password.trim();

  return (
    <div style={{ maxWidth: 420, margin: "80px auto", padding: 20 }}>
      <h1 style={{ marginBottom: 18 }}>Sign In</h1>

      <label style={{ display: "block", marginBottom: 8 }}>Name</label>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter your name"
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 10,
          border: "1px solid #ccc",
          marginBottom: 16,
        }}
      />

      <label style={{ display: "block", marginBottom: 8 }}>Password</label>
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter your password"
        type="password"
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 10,
          border: "1px solid #ccc",
          marginBottom: 16,
        }}
      />
    
      
    </div>
  );
}
