import type React from "react"
import "./globals.css"

export const metadata = {
  title: "Amharic Alphabet Tracing",
  description: "Learn to trace Amharic letters",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Polyfill for Iterator.prototype.toArray for React 19
              if (typeof Iterator !== 'undefined' && !Iterator.prototype.toArray) {
                Iterator.prototype.toArray = function() {
                  const result = [];
                  for (const item of this) {
                    result.push(item);
                  }
                  return result;
                };
              }
              
              // Polyfill for Map/Set iterator toArray
              if (typeof Map !== 'undefined') {
                const originalValues = Map.prototype.values;
                Map.prototype.values = function() {
                  const iterator = originalValues.call(this);
                  if (!iterator.toArray) {
                    iterator.toArray = function() {
                      return Array.from(this);
                    };
                  }
                  return iterator;
                };
              }
              
              if (typeof Set !== 'undefined') {
                const originalValues = Set.prototype.values;
                Set.prototype.values = function() {
                  const iterator = originalValues.call(this);
                  if (!iterator.toArray) {
                    iterator.toArray = function() {
                      return Array.from(this);
                    };
                  }
                  return iterator;
                };
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
