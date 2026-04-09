import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "Social Media Campaign Tracker",
  description: "Track influencer marketing performance seamlessly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className={styles.appContainer}>
          <Sidebar />
          <main className={styles.mainContent}>
            <Header />
            <div className={styles.pageContent}>
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
