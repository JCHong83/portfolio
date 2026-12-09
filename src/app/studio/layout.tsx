// Sanity Studio needs its own root layout now that the site lives under [locale].
// Removed together with Sanity in Step 3.
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
