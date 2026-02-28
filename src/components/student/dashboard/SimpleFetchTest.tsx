"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";

export default function SimpleFetchTest() {
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const test = async () => {
      try {
        const token = Cookies.get("token");
        const apiEndpoint = process.env.NEXT_PUBLIC_API_ENDPOINT;
        
        console.log("[FETCH Test]", {
          token: token ? "FOUND" : "MISSING",
          endpoint: apiEndpoint,
        });

        if (!token) {
          setResult({
            error: "NO TOKEN FOUND IN COOKIES",
            checkBrowser: "Open DevTools > Application > Cookies and look for 'token'",
          });
          return;
        }

        const url = `${apiEndpoint}/panel/dashboard/analytics`;
        console.log("[FETCH] Calling:", url);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "x-api-key": process.env.NEXT_PUBLIC_API_KEY || "",
          },
        });

        console.log("[FETCH] Response Status:", response.status);
        console.log("[FETCH] Response Headers:", Array.from(response.headers.entries()));

        const contentType = response.headers.get("content-type");
        console.log("[FETCH] Content-Type:", contentType);

        const text = await response.text();
        console.log("[FETCH] Response (first 300 chars):", text.substring(0, 300));

        setResult({
          status: response.status,
          statusText: response.statusText,
          contentType,
          isJson: contentType?.includes("application/json"),
          isHtml: contentType?.includes("text/html"),
          responsePreview: text.substring(0, 200),
          fullResponse: text,
        });
      } catch (error: any) {
        console.error("[FETCH] Error:", error);
        setResult({ error: error.message });
      }
    };

    const timer = setTimeout(test, 500);
    return () => clearTimeout(timer);
  }, []);

  if (!result) return null;

  return (
    <div className="fixed top-4 right-4 bg-blue-900 text-white p-4 rounded-lg text-xs max-w-md max-h-96 overflow-auto z-50 font-mono border-2 border-blue-500">
      <h3 className="font-bold text-blue-300 mb-2">🔧 Raw Fetch Test</h3>
      <pre className="whitespace-pre-wrap break-words text-xs">
        {JSON.stringify(result, null, 2)}
      </pre>
    </div>
  );
}
