export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    // A previous attempt that failed leaves a dead <script>: remove it so we can retry cleanly.
    const old = document.getElementById("razorpay-script");
    if (old) {
      if (old.getAttribute("data-state") === "loading") {
        old.addEventListener("load", () => resolve(true), { once: true });
        old.addEventListener("error", () => resolve(false), { once: true });
        return;
      }
      old.remove();
    }

    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.setAttribute("data-state", "loading");
    const timer = setTimeout(() => { script.remove(); resolve(false); }, 15000);
    script.onload = () => { clearTimeout(timer); script.setAttribute("data-state", "ready"); resolve(true); };
    script.onerror = () => { clearTimeout(timer); script.remove(); resolve(false); };
    document.body.appendChild(script);
  });
}

export type RazorpayHandlerResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};
