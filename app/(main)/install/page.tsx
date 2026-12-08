export default function InstallPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 text-gray-900 dark:text-gray-100">
      <h1 className="text-3xl font-bold">Install GamersBD</h1>
      <p className="mt-3">
        Add GamersBD to your Home Screen for a standalone app experience.
      </p>
      <h2 className="mt-8 text-xl font-semibold">Android</h2>
      <ol className="mt-2 list-inside list-decimal space-y-2">
        <li>Open gamersbd.com in Chrome.</li>
        <li>Tap the browser menu, then choose Install app or Add to Home screen.</li>
        <li>Confirm Install.</li>
      </ol>
      <h2 className="mt-8 text-xl font-semibold">iPhone or iPad</h2>
      <ol className="mt-2 list-inside list-decimal space-y-2">
        <li>Open gamersbd.com in Safari.</li>
        <li>Tap Share, then Add to Home Screen.</li>
        <li>Tap Add.</li>
      </ol>
      <p className="mt-8 text-sm text-gray-600 dark:text-gray-300">
        When offline, GamersBD shows an offline notice. Account, checkout, and
        admin data are never stored for offline use.
      </p>
    </main>
  );
}
