
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata = {
  title: "CloudSentry | Security Command Center",
  description:
    "Cloud-Based Intrusion Detection and Threat Monitoring System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
