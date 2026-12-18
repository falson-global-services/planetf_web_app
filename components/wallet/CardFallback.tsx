"use client";

import { Card, CardHead } from "@/components/calm/ui";
import { Component, ReactNode } from "react";

/** Paystack's library throws when its script is blocked or the connection drops. Only the card form may disappear then. */
export class CardFallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Card>
        <CardHead title="Pay with card" />
        <p className="mt-1 text-pf-muted">Card payment could not load. Check your connection or ad blocker and refresh this page. You can still send money to your account number.</p>
      </Card>
    );
  }
}
