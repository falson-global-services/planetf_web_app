"use client";

import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  children: React.ReactNode;
};

export default function QueryProviders({ children }: Props) {
  const router = useRouter();
  const [queryclient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (err) => {
            console.log(err, "er__stackr");

            if (
              err.message === "invalid signature" ||
              err.message === "Unauthenticated." ||
              err.message === "jwt expired"
            ) {
              Cookies.remove("token");
              router.push("/login");
            }
          },
        }),
      })
  );

  return (
    <>
      <QueryClientProvider client={queryclient}>{children}</QueryClientProvider>
    </>
  );
}
