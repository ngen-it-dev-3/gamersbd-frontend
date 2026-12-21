"use client";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { useState, useEffect } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { MoreDotIcon } from "../../icons";
import { getNetOrderRevenue } from "../../pages/Order/orderMetrics";

interface TargetData {
  targetAmount: number;
  currentRevenue: number;
  percentage: number;
  change: number;
  todayRevenue: number;
  remainingAmount: number;
}

export default function MonthlyTarget() {
  const [targetData, setTargetData] = useState<TargetData>({
    targetAmount: 500000, // 5 Lakh BDT target
    currentRevenue: 0,
    percentage: 0,
    change: 0,
    todayRevenue: 0,
    remainingAmount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Get auth token
  const getAuthToken = () => {
    const sessionToken = sessionStorage.getItem("token");
    if (sessionToken) return sessionToken;
    
    try {
      const authUserStr = localStorage.getItem("authUser");
      if (authUserStr) {
        const authUser = JSON.parse(authUserStr);
        if (authUser.token) return authUser.token;
      }
    } catch (error) {
      console.error("Error parsing authUser:", error);
    }
    
    return localStorage.getItem("token");
  };

  // Fetch orders and calculate metrics
  const fetchData = async () => {
    const token = getAuthToken();
    if (!token) {
      setError("No authentication token found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Fetch all orders
      const response = await fetch(
        `${API_ROOT_URL}/orders?page=1&limit=1000`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 401) {
        setError("Session expired. Please login again.");
        setLoading(false);
        return;
      }

      if (!response.ok) throw new Error("Failed to fetch orders");

      const data = await response.json();
      if (data.success) {
        calculateMetrics(data.orders || []);
      } else {
        setError(data.message || "Failed to fetch orders");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // Calculate metrics from orders
  const calculateMetrics = (orders: any[]) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter current month's orders
    const currentMonthOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate.getMonth() === currentMonth && 
             orderDate.getFullYear() === currentYear &&
             ["delivered", "partially_refunded"].includes(order.status);
    });

    // Filter today's orders
    const todayOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= today &&
             ["delivered", "partially_refunded"].includes(order.status);
    });

    // Calculate total revenue for current month
    const currentRevenue = currentMonthOrders.reduce(
      (sum, order) => sum + getNetOrderRevenue(order),
      0
    );

    // Calculate today's revenue
    const todayRevenue = todayOrders.reduce(
      (sum, order) => sum + getNetOrderRevenue(order),
      0
    );

    // Calculate percentage of target achieved
    const targetAmount = 500000; // 5 Lakh BDT target (can be made dynamic)
    const percentage = (currentRevenue / targetAmount) * 100;
    
    // Calculate percentage change from previous month
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    
    const previousMonthOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate.getMonth() === previousMonth && 
             orderDate.getFullYear() === previousYear &&
             order.status === "delivered";
    });
    
    const previousRevenue = previousMonthOrders.reduce(
      (sum, order) => sum + (order.total || 0), 
      0
    );
    
    const change = previousRevenue > 0 
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 
      : currentRevenue > 0 ? 100 : 0;

    setTargetData({
      targetAmount,
      currentRevenue,
      percentage: Math.min(percentage, 100),
      change,
      todayRevenue,
      remainingAmount: Math.max(targetAmount - currentRevenue, 0),
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Chart configuration
  const options: ApexOptions = {
    colors: ["#465FFF"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "radialBar",
      height: 330,
      sparkline: {
        enabled: true,
      },
    },
    plotOptions: {
      radialBar: {
        startAngle: -85,
        endAngle: 85,
        hollow: {
          size: "80%",
        },
        track: {
          background: "#E4E7EC",
          strokeWidth: "100%",
          margin: 5,
        },
        dataLabels: {
          name: {
            show: false,
          },
          value: {
            fontSize: "36px",
            fontWeight: "600",
            offsetY: -40,
            color: "#1D2939",
            formatter: function (val) {
              return val.toFixed(1) + "%";
            },
          },
        },
      },
    },
    fill: {
      type: "solid",
      colors: ["#465FFF"],
    },
    stroke: {
      lineCap: "round",
    },
    labels: ["Progress"],
  };

  const series = [targetData.percentage];

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-admin-gray-200 bg-admin-gray-100 dark:border-admin-gray-800 dark:bg-admin-white/[0.03]">
        <div className="px-5 pt-5 bg-admin-white shadow-default rounded-2xl pb-11 dark:bg-admin-gray-900 sm:px-6 sm:pt-6">
          <div className="flex justify-between">
            <div>
              <h3 className="text-lg font-semibold text-admin-gray-800 dark:text-admin-white/90">
                Monthly Target
              </h3>
              <p className="mt-1 text-admin-gray-500 text-theme-sm dark:text-admin-gray-400">
                Loading target data...
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center h-[330px]">
            <div className="animate-pulse">
              <div className="w-48 h-48 bg-admin-gray-200 rounded-full dark:bg-admin-gray-700"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-admin-gray-200 bg-admin-gray-100 dark:border-admin-gray-800 dark:bg-admin-white/[0.03]">
        <div className="px-5 pt-5 bg-admin-white shadow-default rounded-2xl pb-11 dark:bg-admin-gray-900 sm:px-6 sm:pt-6">
          <div className="flex justify-between">
            <div>
              <h3 className="text-lg font-semibold text-admin-gray-800 dark:text-admin-white/90">
                Monthly Target
              </h3>
              <p className="mt-1 text-admin-gray-500 text-theme-sm dark:text-admin-gray-400">
                {error}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center h-[330px]">
            <button
              onClick={fetchData}
              className="px-4 py-2 text-sm bg-blue-500 text-admin-white rounded-lg hover:bg-blue-600 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-admin-gray-200 bg-admin-gray-100 dark:border-admin-gray-800 dark:bg-admin-white/[0.03]">
      <div className="px-5 pt-5 bg-admin-white shadow-default rounded-2xl pb-11 dark:bg-admin-gray-900 sm:px-6 sm:pt-6">
        <div className="flex justify-between">
          <div>
            <h3 className="text-lg font-semibold text-admin-gray-800 dark:text-admin-white/90">
              Monthly Target
            </h3>
            <p className="mt-1 text-admin-gray-500 text-theme-sm dark:text-admin-gray-400">
              Target you’ve set for each month
            </p>
          </div>
          <div className="relative inline-block">
            <button className="dropdown-toggle" onClick={toggleDropdown}>
              <MoreDotIcon className="text-admin-gray-400 hover:text-admin-gray-700 dark:hover:text-admin-gray-300 size-6" />
            </button>
            <Dropdown
              isOpen={isOpen}
              onClose={closeDropdown}
              className="w-40 p-2"
            >
              <DropdownItem
                onItemClick={closeDropdown}
                className="flex w-full font-normal text-left text-admin-gray-500 rounded-lg hover:bg-admin-gray-100 hover:text-admin-gray-700 dark:text-admin-gray-400 dark:hover:bg-admin-white/5 dark:hover:text-admin-gray-300"
              >
                Set Target
              </DropdownItem>
              <DropdownItem
                onItemClick={closeDropdown}
                className="flex w-full font-normal text-left text-admin-gray-500 rounded-lg hover:bg-admin-gray-100 hover:text-admin-gray-700 dark:text-admin-gray-400 dark:hover:bg-admin-white/5 dark:hover:text-admin-gray-300"
              >
                Export Report
              </DropdownItem>
            </Dropdown>
          </div>
        </div>
        <div className="relative">
          <div className="max-h-[330px]" id="chartDarkStyle">
            <Chart
              options={options}
              series={series}
              type="radialBar"
              height={330}
            />
          </div>

          <span className={`absolute left-1/2 top-full -translate-x-1/2 -translate-y-[95%] rounded-full px-3 py-1 text-xs font-medium ${
            targetData.change >= 0 
              ? "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500"
              : "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500"
          }`}>
            {targetData.change >= 0 ? "+" : ""}{targetData.change.toFixed(1)}%
          </span>
        </div>
        <p className="mx-auto mt-10 w-full max-w-[380px] text-center text-sm text-admin-gray-500 sm:text-base">
          You earned ৳{targetData.currentRevenue.toLocaleString()} this month, 
          {targetData.change >= 0 ? " it's higher than" : " it's lower than"} last month. 
          Keep up your good work!
        </p>
      </div>

      <div className="flex items-center justify-center gap-5 px-6 py-3.5 sm:gap-8 sm:py-5">
        <div>
          <p className="mb-1 text-center text-admin-gray-500 text-theme-xs dark:text-admin-gray-400 sm:text-sm">
            Target
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-admin-gray-800 dark:text-admin-white/90 sm:text-lg">
            ৳{targetData.targetAmount.toLocaleString()}
            {targetData.remainingAmount > 0 && (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.26816 13.6632C7.4056 13.8192 7.60686 13.9176 7.8311 13.9176C7.83148 13.9176 7.83187 13.9176 7.83226 13.9176C8.02445 13.9178 8.21671 13.8447 8.36339 13.6981L12.3635 9.70076C12.6565 9.40797 12.6567 8.9331 12.3639 8.6401C12.0711 8.34711 11.5962 8.34694 11.3032 8.63973L8.5811 11.36L8.5811 2.5C8.5811 2.08579 8.24531 1.75 7.8311 1.75C7.41688 1.75 7.0811 2.08579 7.0811 2.5L7.0811 11.3556L4.36354 8.63975C4.07055 8.34695 3.59568 8.3471 3.30288 8.64009C3.01008 8.93307 3.01023 9.40794 3.30321 9.70075L7.26816 13.6632Z"
                  fill="#D92D20"
                />
              </svg>
            )}
          </p>
        </div>

        <div className="w-px bg-admin-gray-200 h-7 dark:bg-admin-gray-800"></div>

        <div>
          <p className="mb-1 text-center text-admin-gray-500 text-theme-xs dark:text-admin-gray-400 sm:text-sm">
            Revenue
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-admin-gray-800 dark:text-admin-white/90 sm:text-lg">
            ৳{targetData.currentRevenue.toLocaleString()}
            {targetData.change >= 0 ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.60141 2.33683C7.73885 2.18084 7.9401 2.08243 8.16435 2.08243C8.16475 2.08243 8.16516 2.08243 8.16556 2.08243C8.35773 2.08219 8.54998 2.15535 8.69664 2.30191L12.6968 6.29924C12.9898 6.59203 12.9899 7.0669 12.6971 7.3599C12.4044 7.6529 11.9295 7.65306 11.6365 7.36027L8.91435 4.64004L8.91435 13.5C8.91435 13.9142 8.57856 14.25 8.16435 14.25C7.75013 14.25 7.41435 13.9142 7.41435 13.5L7.41435 4.64442L4.69679 7.36025C4.4038 7.65305 3.92893 7.6529 3.63613 7.35992C3.34333 7.06693 3.34348 6.59206 3.63646 6.29926L7.60141 2.33683Z"
                  fill="#039855"
                />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.26816 13.6632C7.4056 13.8192 7.60686 13.9176 7.8311 13.9176C7.83148 13.9176 7.83187 13.9176 7.83226 13.9176C8.02445 13.9178 8.21671 13.8447 8.36339 13.6981L12.3635 9.70076C12.6565 9.40797 12.6567 8.9331 12.3639 8.6401C12.0711 8.34711 11.5962 8.34694 11.3032 8.63973L8.5811 11.36L8.5811 2.5C8.5811 2.08579 8.24531 1.75 7.8311 1.75C7.41688 1.75 7.0811 2.08579 7.0811 2.5L7.0811 11.3556L4.36354 8.63975C4.07055 8.34695 3.59568 8.3471 3.30288 8.64009C3.01008 8.93307 3.01023 9.40794 3.30321 9.70075L7.26816 13.6632Z"
                  fill="#D92D20"
                />
              </svg>
            )}
          </p>
        </div>

        <div className="w-px bg-admin-gray-200 h-7 dark:bg-admin-gray-800"></div>

        <div>
          <p className="mb-1 text-center text-admin-gray-500 text-theme-xs dark:text-admin-gray-400 sm:text-sm">
            Today
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-admin-gray-800 dark:text-admin-white/90 sm:text-lg">
            ৳{targetData.todayRevenue.toLocaleString()}
            {targetData.todayRevenue > 0 ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.60141 2.33683C7.73885 2.18084 7.9401 2.08243 8.16435 2.08243C8.16475 2.08243 8.16516 2.08243 8.16556 2.08243C8.35773 2.08219 8.54998 2.15535 8.69664 2.30191L12.6968 6.29924C12.9898 6.59203 12.9899 7.0669 12.6971 7.3599C12.4044 7.6529 11.9295 7.65306 11.6365 7.36027L8.91435 4.64004L8.91435 13.5C8.91435 13.9142 8.57856 14.25 8.16435 14.25C7.75013 14.25 7.41435 13.9142 7.41435 13.5L7.41435 4.64442L4.69679 7.36025C4.4038 7.65305 3.92893 7.6529 3.63613 7.35992C3.34333 7.06693 3.34348 6.59206 3.63646 6.29926L7.60141 2.33683Z"
                  fill="#039855"
                />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M7.26816 13.6632C7.4056 13.8192 7.60686 13.9176 7.8311 13.9176C7.83148 13.9176 7.83187 13.9176 7.83226 13.9176C8.02445 13.9178 8.21671 13.8447 8.36339 13.6981L12.3635 9.70076C12.6565 9.40797 12.6567 8.9331 12.3639 8.6401C12.0711 8.34711 11.5962 8.34694 11.3032 8.63973L8.5811 11.36L8.5811 2.5C8.5811 2.08579 8.24531 1.75 7.8311 1.75C7.41688 1.75 7.0811 2.08579 7.0811 2.5L7.0811 11.3556L4.36354 8.63975C4.07055 8.34695 3.59568 8.3471 3.30288 8.64009C3.01008 8.93307 3.01023 9.40794 3.30321 9.70075L7.26816 13.6632Z"
                  fill="#D92D20"
                />
              </svg>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}