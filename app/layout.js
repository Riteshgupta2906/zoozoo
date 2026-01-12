import { Poppins } from "next/font/google";
import "./globals.css";
import ClientLayout from "./components/ClientLayout";
import "@livekit/components-styles";
import "@livekit/components-styles/prefabs";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata = {
  title: "MlZero Interview",
  description: "Interview Platform for Ml Zero",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} font-sans antialiased`}>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
