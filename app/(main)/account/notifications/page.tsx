"use client";

import { useEffect, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { useUserAuth } from "@/app/contexts/UserAuthContext";

interface NotificationPreferences {
  email: boolean;
  push: boolean;
}

const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function decodeVapidKey(value: string): ArrayBuffer {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1) {
    bytes[index] = raw.charCodeAt(index);
  }
  return bytes.buffer;
}

export default function NotificationSettingsPage() {
  const { user, token } = useUserAuth();
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email: false,
    push: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    fetch(`${API_ROOT_URL}/notifications/preferences`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load preferences");
        }
        if (active) setPreferences(result.data);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load preferences",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const savePreference = async (
    channel: "email" | "push",
    enabled: boolean,
  ): Promise<boolean> => {
    if (!token) {
      setError("Sign in to manage notification preferences.");
      return false;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${API_ROOT_URL}/notifications/preferences`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ channel, enabled }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update preference");
      }
      setPreferences((current) => ({ ...current, [channel]: enabled }));
      setMessage(
        enabled
          ? `${channel === "email" ? "Email" : "Push"} promotions enabled.`
          : `${channel === "email" ? "Email" : "Push"} promotions disabled.`,
      );
      return true;
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not update preference",
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const togglePush = async (enabled: boolean) => {
    if (!token) {
      setError("Sign in to manage notification preferences.");
      return;
    }
    if (!enabled) {
      const preferenceSaved = await savePreference("push", false);
      if (!preferenceSaved) return;
      try {
        if ("serviceWorker" in navigator) {
          const registration = await navigator.serviceWorker.ready;
          const subscription = await registration.pushManager.getSubscription();
          if (subscription) {
            const response = await fetch(
              `${API_ROOT_URL}/notifications/push-subscriptions`,
              {
                method: "DELETE",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ endpoint: subscription.endpoint }),
              },
            );
            if (!response.ok) {
              throw new Error("Could not remove push subscription");
            }
            await subscription.unsubscribe();
          }
        }
        setPreferences((current) => ({ ...current, push: false }));
      } catch (disableError) {
        setError(
          disableError instanceof Error
            ? disableError.message
            : "Could not disable push notifications",
        );
      }
      return;
    }

    if (!publicVapidKey) {
      setError("Push notifications are not configured on this site yet.");
      return;
    }
    if (
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      setError("Push notifications are not supported by this browser.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Allow notifications in your browser to continue.");
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ||
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(publicVapidKey),
        }));
      const response = await fetch(
        `${API_ROOT_URL}/notifications/push-subscriptions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ subscription: subscription.toJSON() }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save push subscription");
      }
      const preferenceSaved = await savePreference("push", true);
      if (!preferenceSaved) {
        await subscription.unsubscribe();
        await fetch(`${API_ROOT_URL}/notifications/push-subscriptions`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
      }
    } catch (pushError) {
      setError(
        pushError instanceof Error
          ? pushError.message
          : "Could not enable push notifications",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-12 text-gray-200 dark:text-gray-900">
        <h1 className="text-3xl font-bold">Notification preferences</h1>
        <p className="mt-4 text-gray-400 dark:text-gray-600">
          Sign in to manage email and push notifications.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-12 text-gray-200 dark:text-gray-900">
      <h1 className="text-3xl font-bold">Notification preferences</h1>
      <p className="mt-3 text-gray-400 dark:text-gray-600">
        Choose whether GamersBD may send you optional promotional alerts.
        Order, payment, and security messages remain enabled.
      </p>
      {loading ? (
        <p className="mt-8" role="status">Loading notification preferences…</p>
      ) : (
        <div className="mt-8 space-y-5">
          <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <input
              type="checkbox"
              checked={preferences.email}
              disabled={saving}
              onChange={(event) =>
                void savePreference("email", event.currentTarget.checked)
              }
              className="mt-1"
            />
            <span>
              <span className="block font-semibold">Promotional email</span>
              <span className="text-sm text-gray-400 dark:text-gray-600">
                Sent to {user.email}. You can unsubscribe from any promotional
                email.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <input
              type="checkbox"
              checked={preferences.push}
              disabled={saving || !publicVapidKey}
              onChange={(event) => void togglePush(event.currentTarget.checked)}
              className="mt-1"
            />
            <span>
              <span className="block font-semibold">Promotional push alerts</span>
              <span className="text-sm text-gray-400 dark:text-gray-600">
                {publicVapidKey
                  ? "Requires browser permission and an installed or open supported browser."
                  : "Push setup is waiting for the site administrator to configure VAPID keys."}
              </span>
            </span>
          </label>
        </div>
      )}
      {error && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="mt-5 text-sm text-green-700 dark:text-green-400">{message}</p>}
    </main>
  );
}
