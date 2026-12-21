export const BANGLADESH_DISTRICTS = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Kishoreganj",
  "Khulna",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
] as const;

interface OrderMetricRecord {
  _id?: string;
  status: string;
  total?: number;
  refundedAmount?: number;
  payment?: { status?: string };
}

interface OrderPage<T> {
  orders?: T[];
  pages?: number;
}

export async function collectPaginatedOrders<T>(
  firstPage: OrderPage<T>,
  fetchPage: (page: number) => Promise<OrderPage<T>>,
) {
  const orders = [...(firstPage.orders || [])];
  const totalPages = Math.max(1, Math.ceil(Number(firstPage.pages) || 1));

  for (let page = 2; page <= totalPages; page += 1) {
    const result = await fetchPage(page);
    orders.push(...(result.orders || []));
  }

  return orders;
}

export interface RefundMetricRecord {
  status: string;
  refundInitiatedAt?: string;
  refundAmount?: number;
}

export function getNetOrderRevenue(order: OrderMetricRecord) {
  if (["cancelled", "refunded"].includes(order.status)) return 0;
  const total = Number.isFinite(order.total) ? Math.max(0, order.total || 0) : 0;
  const refunded = Number.isFinite(order.refundedAmount)
    ? Math.min(total, Math.max(0, order.refundedAmount || 0))
    : 0;
  return total - refunded;
}

const isRefundAccounted = (request: RefundMetricRecord) =>
  ["refund_approved", "refund_initiated"].includes(request.status) ||
  Boolean(request.refundInitiatedAt);

const getRefundAmount = (request: RefundMetricRecord) => {
  const amount = request.refundAmount ?? 0;
  return Number.isFinite(amount) ? Math.max(0, amount) : 0;
};

export function deriveOrderStats(orders: OrderMetricRecord[]) {
  const validRevenue = orders
    .filter((order) => ["delivered", "partially_refunded"].includes(order.status))
    .filter((order) =>
      ["completed", "partially_refunded"].includes(order.payment?.status || ""),
    )
    .reduce((sum, order) => sum + getNetOrderRevenue(order), 0);

  return {
    totalOrders: orders.length,
    byStatus: {
      pending: orders.filter((order) => order.status === "pending").length,
      processing: orders.filter((order) => order.status === "processing").length,
      delivered: orders.filter((order) => order.status === "delivered").length,
    },
    totalRevenue: validRevenue,
  };
}

export function matchesDistrict(
  address: { city?: string; state?: string } | undefined,
  district: string,
) {
  if (!district) return true;
  const normalizedDistrict = district.trim().toLocaleLowerCase();
  return [address?.city, address?.state].some(
    (value) => value?.trim().toLocaleLowerCase() === normalizedDistrict,
  );
}

export function getRefundMetrics(requests: RefundMetricRecord[]) {
  const accountedRefunds = requests.filter(isRefundAccounted);

  return {
    count: accountedRefunds.length,
    amount: accountedRefunds.reduce((sum, request) => sum + getRefundAmount(request), 0),
  };
}

export function getAfterSalesStats(requests: RefundMetricRecord[]) {
  return {
    total: requests.length,
    inReview: requests.filter(
      (request) => !["completed", "rejected"].includes(request.status),
    ).length,
    refunds: getRefundMetrics(requests),
    completed: requests.filter((request) => request.status === "completed").length,
  };
}
