"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Erreur lors de votre inscription");
        return;
      }

      setMessage("CInscription réussie");
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (error) {
      setMessage("Erreur serveur");
    }

    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-violet-200">
      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-lg shadow-md w-full max-w-sm space-y-4 bg-white"
      >
        <h1 className="text-xl font-bold text-center text-gray-800">
          Inscription
        </h1>

        <input
          type="text"
          placeholder="Nom"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black"
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black"
          required
        />

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black"
          required
        />

        <button
          type="submit"
          className="w-full bg-violet-700 text-white py-2 rounded-lg hover:bg-violet-900 transition"
        >
          S'inscrire
        </button>

        <Link href="/login" className="py-2 rounded-lg w-full px-1 text-black">
          Vous avez déjà un compte ?{" "}
          <span className="underline text-violet-500">Connectez-vous</span>
        </Link>

         {message && (
          <p className="text-center text-sm text-gray-700">{message}</p>
        )}
      </form>
    </div>
  );
}
