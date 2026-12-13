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
  status: string;
  total?: number;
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

export function deriveOrderStats(orders: OrderMetricRecord[]) {
  const validRevenue = orders
    .filter((order) => !["cancelled", "refunded"].includes(order.status))
    .filter((order) => ["completed", "paid"].includes(order.payment?.status || ""))
    .reduce((sum, order) => sum + (order.total || 0), 0);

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

interface RefundMetricRecord {
  status: string;
  refundInitiatedAt?: string;
  refundAmount?: number;
  order?: { total?: number };
}

export function getRefundMetrics(requests: RefundMetricRecord[]) {
  const initiatedRefunds = requests.filter(
    (request) =>
      request.status === "refund_initiated" || Boolean(request.refundInitiatedAt),
  );

  return {
    count: initiatedRefunds.length,
    amount: initiatedRefunds.reduce((sum, request) => {
      const amount = request.refundAmount ?? request.order?.total ?? 0;
      return sum + (Number.isFinite(amount) ? Math.max(0, amount) : 0);
    }, 0),
  };
}
