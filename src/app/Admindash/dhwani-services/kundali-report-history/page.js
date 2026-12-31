
"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_DOWNLOADED_KUNDALI_REPORT } from "@/app/graphQL/astroHiring";

const PAGE_LIMIT = 20;

const INITIAL_FILTERS = {
  query: "",
  paymentStatus: "",
  reportStatus: "",
  productCode: "",
  country: "",
  state: "",
  city: "",
  platform: "",
  downloadedOnly: "",
  startDate: "",
  endDate: "",
};

const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "CANCELLED",
  "SUCCESS",
];

const REPORT_STATUSES = [
  "PENDING",
  "PROCESSING",
  "GENERATED",
  "FAILED",
];

const formatLabel = (value) => {
  if (value === null || value === undefined || value === "") return "-";

  return String(value)
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
};

const formatMoney = (value) => {
  if (value === null || value === undefined || value === "") return "-";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
};

const Field = ({ label, value, className = "" }) => {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "-"
      : String(value);

  return (
    <div className={`min-w-0 ${className}`}>
      <p className="mb-1 text-[9px] font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p
        title={displayValue}
        className="truncate text-[11px] font-medium text-gray-700"
      >
        {displayValue}
      </p>
    </div>
  );
};

const getPaymentStyle = (status) => {
  const value = String(status || "").toUpperCase();

  if (["PAID", "SUCCESS", "COMPLETED"].includes(value)) {
    return "bg-green-100 text-green-700";
  }

  if (["FAILED", "CANCELLED", "REJECTED"].includes(value)) {
    return "bg-red-100 text-red-700";
  }

  if (["PENDING", "PROCESSING", "INITIATED"].includes(value)) {
    return "bg-yellow-100 text-yellow-700";
  }

  return "bg-gray-100 text-gray-600";
};

const SmallBadge = ({ children, color = "gray" }) => {
  const colors = {
    gray: "bg-gray-100 text-gray-600",
    purple: "bg-purple-100 text-purple-700",
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
  };

  return (
    <span
      className={`inline-flex max-w-full items-center rounded-full px-2 py-1 text-[9px] font-semibold ${colors[color]}`}
    >
      {children}
    </span>
  );
};

export default function KundaliBookingReport() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [refreshing, setRefreshing] = useState(false);

  const variables = useMemo(
    () => ({
      page: currentPage,
      limit: PAGE_LIMIT,

      query: appliedFilters.query.trim() || undefined,
      paymentStatus: appliedFilters.paymentStatus || undefined,
      reportStatus: appliedFilters.reportStatus || undefined,
      productCode: appliedFilters.productCode.trim() || undefined,

      country: appliedFilters.country.trim() || undefined,
      state: appliedFilters.state.trim() || undefined,
      city: appliedFilters.city.trim() || undefined,
      platform: appliedFilters.platform.trim() || undefined,

      downloadedOnly:
        appliedFilters.downloadedOnly === ""
          ? undefined
          : appliedFilters.downloadedOnly === "true",

      startDate: appliedFilters.startDate || undefined,
      endDate: appliedFilters.endDate || undefined,
    }),
    [currentPage, appliedFilters],
  );

  const {
    data,
    loading,
    error,
    refetch,
  } = useQuery(GET_DOWNLOADED_KUNDALI_REPORT, {
    variables,
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });

  const report = data?.getdownloadedKundaliReport;
  const bookings = report?.data || [];
  const total = report?.total || 0;
  const totalPages = report?.totalPages || 0;

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();

    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate > filters.endDate
    ) {
      alert("Start date cannot be later than end date.");
      return;
    }

    setCurrentPage(1);
    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    setFilters({ ...INITIAL_FILTERS });
    setAppliedFilters({ ...INITIAL_FILTERS });
    setCurrentPage(1);
  };

  const handleRefresh = async () => {
    if (refreshing) return;

    try {
      setRefreshing(true);
      await refetch(variables);
    } catch (err) {
      console.error("Kundali report refresh failed:", err);
    } finally {
      setRefreshing(false);
    }
  };

  const isLoading = loading || refreshing;

  return (
    <section className="w-full rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      {/* HEADER */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Kundali Bookings
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Manage and monitor Kundali report bookings
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* FILTERS */}
      <form
        onSubmit={handleApplyFilters}
        className="mb-5 rounded-xl border border-gray-200 bg-gray-50 p-4"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">
            Filter Kundali Bookings
          </h3>

          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-purple-600 hover:text-purple-800"
          >
            Reset All
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Search
            </label>
            <input
              name="query"
              value={filters.query}
              onChange={handleFilterChange}
              placeholder="Search user, mobile, order ID..."
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Payment Status
            </label>
            <select
              name="paymentStatus"
              value={filters.paymentStatus}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            >
              <option value="">All Payment Statuses</option>
              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatLabel(status)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Report Status
            </label>
            <select
              name="reportStatus"
              value={filters.reportStatus}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            >
              <option value="">All Report Statuses</option>
              {REPORT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatLabel(status)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Product Code
            </label>
            <input
              name="productCode"
              value={filters.productCode}
              onChange={handleFilterChange}
              placeholder="e.g. VR"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs uppercase outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Country
            </label>
            <input
              name="country"
              value={filters.country}
              onChange={handleFilterChange}
              placeholder="Country"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              State
            </label>
            <input
              name="state"
              value={filters.state}
              onChange={handleFilterChange}
              placeholder="State"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              City
            </label>
            <input
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              placeholder="City"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Platform
            </label>
            <input
              name="platform"
              value={filters.platform}
              onChange={handleFilterChange}
              placeholder="Web / Android / iOS"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Download Status
            </label>
            <select
              name="downloadedOnly"
              value={filters.downloadedOnly}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            >
              <option value="">All</option>
              <option value="true">Downloaded Only</option>
              <option value="false">Not Downloaded</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              max={filters.endDate || undefined}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-600">
              End Date
            </label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              min={filters.startDate || undefined}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-lg bg-purple-600 px-5 py-2 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
          >
            Apply Filters
          </button>
        </div>
      </form>

      {/* SUMMARY */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-500">
          Total bookings:{" "}
          <span className="font-semibold text-gray-800">{total}</span>
        </p>

        <p className="text-[11px] text-gray-500">
          Showing {bookings.length} records on page {currentPage}
        </p>
      </div>

      {/* ERROR */}
      {(error || report?.success === false) && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600">
          {error?.message ||
            report?.message ||
            "Unable to load Kundali bookings."}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="space-y-2">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-xl bg-gray-100"
            />
          ))}
        </div>
      )}

      {/* DESKTOP BOOKING ROWS */}
      {!loading && !error && bookings.length > 0 && (
        <div className="hidden space-y-2 xl:block">
          {bookings.map((booking, index) => (
            <article
              key={booking.id}
              className="rounded-xl border border-gray-200 bg-white px-3 py-3 transition hover:border-purple-200 hover:bg-purple-50/20"
            >
              <div className="grid grid-cols-12 items-center gap-x-3 gap-y-3">

                {/* INDEX */}
                <div className="col-span-1">
                  <p className="text-[9px] text-gray-400">#</p>
                  <p className="text-xs font-semibold text-gray-600">
                    {(currentPage - 1) * PAGE_LIMIT + index + 1}
                  </p>
                </div>

                {/* USER */}
                <div className="col-span-2 min-w-0 border-l border-gray-100 pl-3">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Customer
                  </p>
                  <p className="truncate text-xs font-semibold text-gray-800" title={booking.userName || ""}>
                    {booking.userName || "-"}
                  </p>
                  <p className="mt-1 truncate text-[10px] text-gray-500">
                    {booking.userMobile || "-"}
                  </p>
                  <p className="mt-1 truncate text-[9px] text-gray-400" title={booking.userId || ""}>
                    ID: {booking.userId || "-"}
                  </p>
                </div>

                {/* PRODUCT */}
                <div className="col-span-2 min-w-0 border-l border-gray-100 pl-3">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Product
                  </p>
                  <div className="flex items-center gap-2">
              
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-gray-800" title={booking.productName || ""}>
                        {booking.productName || "-"}
                      </p>
                      <p className="mt-1 text-[10px] text-purple-600">
                        {booking.productCode || "-"}
                      </p>
                      <p className="mt-1 truncate text-[9px] text-gray-400">
                        {booking.language || "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* PAYMENT */}
                <div className="col-span-2 min-w-0 border-l border-gray-100 pl-3">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Payment
                  </p>
                  <Field label="Amount" value={formatMoney(booking.amount)} />
                  <Field
                    className="mt-2"
                    label="Final Paid"
                    value={formatMoney(booking.finalPaidAmount)}
                  />
                </div>

                {/* DISCOUNT / CASHBACK */}
                <div className="col-span-1 min-w-0 border-l border-gray-100 pl-3">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Offers
                  </p>
                  <Field label="Discount" value={formatMoney(booking.discountAmount)} />
                  <Field
                    className="mt-2"
                    label="Cashback"
                    value={formatMoney(booking.cashbackAmount)}
                  />
                </div>

                {/* COUPON */}
                <div className="col-span-1 min-w-0 border-l border-gray-100 pl-3">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Coupon
                  </p>
                  <p className="truncate text-[11px] font-semibold text-gray-700" title={booking.couponName || ""}>
                    {booking.couponName || "-"}
                  </p>
                  <p className="mt-1 truncate text-[10px] text-gray-500">
                    {booking.couponType || "-"}
                  </p>
                </div>

                {/* LOCATION */}
                <div className="col-span-2 min-w-0 border-l border-gray-100 pl-3">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Location
                  </p>
                  <p
                    className="truncate text-[11px] font-medium text-gray-700"
                    title={[booking.city, booking.state, booking.country].filter(Boolean).join(", ")}
                  >
                    {[booking.city, booking.state, booking.country]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </p>
                  <p className="mt-1 truncate text-[10px] text-gray-500">
                    Platform: {booking.platform || "-"}
                  </p>
                </div>

                {/* PAID AT */}
                <div className="col-span-1 min-w-0 border-l border-gray-100 pl-3">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Paid At
                  </p>
                  <p className="text-[10px] font-medium text-gray-600">
                    {formatDate(booking.paidAt)}
                  </p>
                </div>
              </div>

              {/* IDs */}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-gray-100 pt-2">
                <p className="max-w-full truncate text-[9px] text-gray-400" title={booking.id || ""}>
                  Booking ID: {booking.id || "-"}
                </p>
                <p className="max-w-full truncate text-[9px] text-gray-400" title={booking.paymentOrderId || ""}>
                  Payment Order ID: {booking.paymentOrderId || "-"}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TABLET + MOBILE CARDS */}
      {!loading && !error && bookings.length > 0 && (
        <div className="space-y-3 xl:hidden">
          {bookings.map((booking, index) => (
            <article
              key={booking.id}
              className="rounded-xl border border-gray-200 p-3"
            >
              <div className="flex items-center gap-3">
                {booking.productImage ? (
                  <img
                    src={booking.productImage}
                    alt={booking.productName || "Kundali report"}
                    className="h-11 w-11 shrink-0 rounded-lg border object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-purple-50">
                    📄
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-gray-800">
                    {booking.productName || "-"}
                  </p>
                  <p className="mt-1 text-[10px] text-purple-600">
                    {booking.productCode || "-"}
                  </p>
                </div>

                <SmallBadge color="purple">
                  #{(currentPage - 1) * PAGE_LIMIT + index + 1}
                </SmallBadge>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-3">
                <Field label="User Name" value={booking.userName} />
                <Field label="Mobile" value={booking.userMobile} />
                <Field label="User ID" value={booking.userId} />
                <Field label="Language" value={booking.language} />
                <Field label="Amount" value={formatMoney(booking.amount)} />
                <Field label="Final Paid" value={formatMoney(booking.finalPaidAmount)} />
                <Field label="Discount" value={formatMoney(booking.discountAmount)} />
                <Field label="Cashback" value={formatMoney(booking.cashbackAmount)} />

                <div className="min-w-0">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Coupon
                  </p>
                  <p className="truncate text-[11px] font-medium text-gray-700">
                    {booking.couponName || "-"}
                  </p>
                  <p className="mt-1 text-[10px] text-gray-500">
                    {booking.couponType || "-"}
                  </p>
                </div>

                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <p className="mb-1 text-[9px] font-semibold uppercase text-gray-400">
                    Location
                  </p>
                  <p className="truncate text-[11px] text-gray-700">
                    {[booking.city, booking.state, booking.country]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </p>
                </div>

                <Field label="Platform" value={booking.platform} />
                <Field label="Paid At" value={formatDate(booking.paidAt)} />
              </div>

              <div className="mt-3 space-y-1 border-t border-gray-100 pt-2">
                <Field label="Booking ID" value={booking.id} />
                <Field label="Payment Order ID" value={booking.paymentOrderId} />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* EMPTY */}
      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">
          <p className="text-sm font-semibold text-gray-600">
            No Kundali bookings found
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Try changing your filters or resetting them.
          </p>
        </div>
      )}

      {/* PAGINATION */}
      {!loading && !error && totalPages > 0 && (
        <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Page{" "}
            <span className="font-semibold text-gray-800">
              {report?.currentPage || currentPage}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {totalPages}
            </span>
            {" • "}Total: {total}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage <= 1 || isLoading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage >= totalPages || isLoading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
