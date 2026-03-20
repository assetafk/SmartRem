"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";

import { ApiError, loginUser, registerUser } from "@/services/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await registerUser(email, password);
      toast.success("Аккаунт создан. Войдите.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Ошибка регистрации");
    } finally {
      setBusy(false);
    }
  };

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const t = await loginUser(email, password);
      window.localStorage.setItem("smartrem_token", t.access_token);
      toast.success("Вход выполнен");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Ошибка входа");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-emerald-600 hover:underline"
      >
        ← На главную
      </Link>
      <h1 className="mb-6 text-2xl font-bold">Аккаунт</h1>
      <p className="mb-6 text-sm text-zinc-500">
        После входа корзина привязывается к пользователю (см. API). Гостевая
        корзина по-прежнему через{" "}
        <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">X-Session-Id</code>.
      </p>
      <form className="flex flex-col gap-4" onSubmit={onLogin}>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500" htmlFor="em">
            Email
          </label>
          <input
            id="em"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500" htmlFor="pw">
            Пароль
          </label>
          <input
            id="pw"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            Войти
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onRegister}
            className="rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-semibold hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
          >
            Регистрация
          </button>
        </div>
      </form>
    </div>
  );
}
