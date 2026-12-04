// Order statuses as the admin sees them, and which changes the admin may make.
// "Pending payment", "Paid" and "Expired" are set by checkout and Razorpay only.

export const STATUS_INFO = {
  pending_payment: { label: "Pending payment", tone: "neutral" },
  paid: { label: "Paid", tone: "success" },
  processing: { label: "Processing", tone: "warning" },
  shipped: { label: "Shipped", tone: "warning" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  refunded: { label: "Refunded", tone: "danger" },
  expired: { label: "Expired", tone: "neutral" },
};

export const NEXT_STATUSES = {
  pending_payment: ["cancelled"],
  paid: ["processing", "shipped", "delivered", "cancelled"],
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: ["refunded"],
  refunded: [],
  expired: [],
};

// Orders whose payment was received (stock was taken for them).
export const PAID_STATUSES = ["paid", "processing", "shipped", "delivered"];
