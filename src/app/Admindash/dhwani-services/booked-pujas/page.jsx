"use client";

import { useMemo, useState } from "react";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

const PAGE_LIMIT = 20;

/* ==========================================
   GRAPHQL QUERY
========================================== */

const GET_ADMIN_PUJA_BOOKING_REPORT = gql`
  query GetAdminPujaBookingReport(
    $page: Int
    $limit: Int
    $paymentStatus: PaymentStatus
    $bookingStatus: BookingStatus
    $query: String
    $country: String
    $state: String
    $city: String
    $platform: String
    $startDate: String
    $endDate: String
  ) {
    getAdminPujaBookingReport(
      page: $page
      limit: $limit
      paymentStatus: $paymentStatus
      bookingStatus: $bookingStatus
      query: $query
      country: $country
      state: $state
      city: $city
      platform: $platform
      startDate: $startDate
      endDate: $endDate
    ) {
      success
      total
      currentPage
      totalPages
      limit

      data {
        id
        userId
        userName
        userMobile

        pujaId
        pujaName

        mantraOptionId
        mantraOptionName

        quantity
        unitPrice
        totalAmount

        originalAmount
        payableAmount
        discountAmount
        cashbackAmount
        paymentAmount
        finalPaidAmount

        couponId
        couponName
        couponType
        isCouponApplied

        paymentOrderId
        paymentStatus
        paymentOrderStatus
        bookingStatus

        invoiceNo
        razorpayOrderId
        razorpayPaymentId
        provider
        paidAt

        country
        state
        city
        platform

        taxableAmount
        gstRate
        cgst
        sgst
        igst
        totalTax

        pgCharge
        pgTotal
        receivableAmount

        bookingDate
      }
    }
  }
`;

/* ==========================================
   FILTER CONSTANTS
========================================== */

const INITIAL_FILTERS = {
  query: "",
  paymentStatus: "",
  bookingStatus: "",
  country: "",
  state: "",
  city: "",
  platform: "",
  startDate: "",
  endDate: "",
};

const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "SUCCESS",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
];

const BOOKING_STATUSES = [
  "PENDING",
  "COMPLETED",
  "CANCELLED",
];

/* ==========================================
   HELPERS
========================================== */

const formatStatus = (status) => {
  if (!status) return "-";

  return String(status)
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
};

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || amount === "") {
    return "-";
  }

  return `₹${Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getStatusStyle = (status) => {
  switch (String(status || "").toUpperCase()) {
    case "PAID":
    case "SUCCESS":
    case "COMPLETED":
      return "bg-green-100 text-green-700";

    case "PENDING":
    case "PROCESSING":
      return "bg-yellow-100 text-yellow-700";

    case "FAILED":
    case "CANCELLED":
    case "REJECTED":
      return "bg-red-100 text-red-700";

    case "REFUNDED":
      return "bg-blue-100 text-blue-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
      status,
    )}`}
  >
    {formatStatus(status)}
  </span>
);

const Field = ({ label, value, className = "" }) => {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "-"
      : String(value);

  return (
    <div className={`min-w-0 ${className}`}>
      <p className="text-[9px] font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p
        title={displayValue}
        className="mt-0.5 break-words text-[11px] font-medium text-gray-700"
      >
        {displayValue}
      </p>
    </div>
  );
};

const SmallLine = ({ label, value }) => (
  <p className="text-[10px] leading-5 text-gray-600">
    <span className="text-gray-400">{label}: </span>
    <span className="font-medium text-gray-700">
      {value === null || value === undefined || value === ""
        ? "-"
        : value}
    </span>
  </p>
);

const FilterInput = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  ...props
}) => (
  <div>
    <label className="mb-1.5 block text-xs font-medium text-gray-600">
      {label}
    </label>

    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      {...props}
      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
    />
  </div>
);

/* ==========================================
   MAIN COMPONENT
========================================== */

export default function PujaBookingReport() {
  const [currentPage, setCurrentPage] = useState(1);

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);

  const [refreshing, setRefreshing] = useState(false);

  /* ==========================================
     QUERY VARIABLES
  ========================================== */

  const variables = useMemo(
    () => ({
      page: currentPage,
      limit: PAGE_LIMIT,

      query: appliedFilters.query.trim() || undefined,

      paymentStatus: appliedFilters.paymentStatus || undefined,
      bookingStatus: appliedFilters.bookingStatus || undefined,

      country: appliedFilters.country.trim() || undefined,
      state: appliedFilters.state.trim() || undefined,
      city: appliedFilters.city.trim() || undefined,
      platform: appliedFilters.platform.trim() || undefined,

      startDate: appliedFilters.startDate || undefined,
      endDate: appliedFilters.endDate || undefined,
    }),
    [currentPage, appliedFilters],
  );

  /* ==========================================
     APOLLO QUERY
  ========================================== */

  const { data, loading, error, refetch } = useQuery(
    GET_ADMIN_PUJA_BOOKING_REPORT,
    {
      variables,
      fetchPolicy: "network-only",
      notifyOnNetworkStatusChange: true,
    },
  );

  const report = data?.getAdminPujaBookingReport;

  const bookings = report?.data || [];
  const total = report?.total || 0;
  const totalPages = Math.max(report?.totalPages || 1, 1);

  const isLoading = loading || refreshing;

  /* ==========================================
     FILTER HANDLERS
  ========================================== */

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

  /* ==========================================
     REFRESH
  ========================================== */

  const handleRefresh = async () => {
    if (refreshing) return;

    try {
      setRefreshing(true);
      await refetch(variables);
    } catch (err) {
      console.error("Failed to refresh puja bookings:", err);
    } finally {
      setRefreshing(false);
    }
  };

  /* ==========================================
     PAGINATION
  ========================================== */

  const handlePrevious = () => {
    setCurrentPage((previous) => Math.max(1, previous - 1));
  };

  const handleNext = () => {
    setCurrentPage((previous) => Math.min(totalPages, previous + 1));
  };

  /* ==========================================
     UI
  ========================================== */

  return (
    <section className="w-full rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      {/* HEADER */}

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Puja Bookings
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor all Puja bookings and payment details.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* FILTERS */}

      <form
        onSubmit={handleApplyFilters}
        className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">
            Filter Puja Bookings
          </h3>

          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-purple-600 hover:text-purple-800"
          >
            Reset All
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* SEARCH */}

          <div className="lg:col-span-2">
            <FilterInput
              label="Search"
              name="query"
              value={filters.query}
              onChange={handleFilterChange}
              placeholder="Search user, mobile, puja, invoice, order ID..."
            />
          </div>

          {/* PAYMENT STATUS */}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-600">
              Payment Status
            </label>

            <select
              name="paymentStatus"
              value={filters.paymentStatus}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500"
            >
              <option value="">All Payment Statuses</option>

              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>

          {/* BOOKING STATUS */}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-600">
              Booking Status
            </label>

            <select
              name="bookingStatus"
              value={filters.bookingStatus}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500"
            >
              <option value="">All Booking Statuses</option>

              {BOOKING_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>

          {/* COUNTRY */}

          <FilterInput
            label="Country"
            name="country"
            value={filters.country}
            onChange={handleFilterChange}
            placeholder="Country"
          />

          {/* STATE */}

          <FilterInput
            label="State"
            name="state"
            value={filters.state}
            onChange={handleFilterChange}
            placeholder="State"
          />

          {/* CITY */}

          <FilterInput
            label="City"
            name="city"
            value={filters.city}
            onChange={handleFilterChange}
            placeholder="City"
          />

          {/* PLATFORM */}

          <FilterInput
            label="Platform"
            name="platform"
            value={filters.platform}
            onChange={handleFilterChange}
            placeholder="Web / Android / iOS"
          />

          {/* START DATE */}

          <FilterInput
            label="Start Date"
            name="startDate"
            type="date"
            value={filters.startDate}
            onChange={handleFilterChange}
            max={filters.endDate || undefined}
          />

          {/* END DATE */}

          <FilterInput
            label="End Date"
            name="endDate"
            type="date"
            value={filters.endDate}
            onChange={handleFilterChange}
            min={filters.startDate || undefined}
          />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-lg bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-50"
          >
            Apply Filters
          </button>
        </div>
      </form>

      {/* SUMMARY */}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-500">
          Total bookings:{" "}
          <span className="font-semibold text-gray-800">{total}</span>
        </p>

        <p className="text-xs text-gray-500">
          Showing {bookings.length} records on page {currentPage}
        </p>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <p>Unable to load Puja bookings.</p>
          <p className="mt-1 text-xs">{error.message}</p>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {report?.success === false && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          Unable to fetch bookings.
        </div>
      )}

      {/* LOADING */}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-xl bg-gray-100"
            />
          ))}
        </div>
      )}

      {/* BOOKINGS */}

      {!loading && !error && bookings.length > 0 && (
        <>
          {/* DESKTOP TABLE */}

          <div className="hidden overflow-x-auto rounded-xl border border-gray-200 lg:block">
            <table className="w-full min-w-[1800px] text-left">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    "#",
                    "Customer",
                    "Puja Details",
                    "Quantity",
                    "Amount Details",
                    "Coupon",
                    "Payment Status",
                    "Booking Status",
                    "Payment / Invoice",
                    "Location",
                    "Tax Details",
                    "Gateway Charges",
                    "Booking Date",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-gray-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {bookings.map((booking, index) => (
                  <tr
                    key={booking.id}
                    className="align-top text-xs transition hover:bg-gray-50"
                  >
                    {/* INDEX */}

                    <td className="px-3 py-4 text-gray-500">
                      {(currentPage - 1) * PAGE_LIMIT + index + 1}
                    </td>

                    {/* CUSTOMER */}

                    <td className="min-w-[150px] px-3 py-4">
                      <p className="font-semibold text-gray-800">
                        {booking.userName || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        {booking.userMobile || "-"}
                      </p>

                      <p
                        title={booking.userId}
                        className="mt-1 text-[9px] text-gray-400"
                      >
                        ID: {booking.userId || "-"}
                      </p>
                    </td>

                    {/* PUJA DETAILS */}

                    <td className="min-w-[150px] px-3 py-4">
                      <p className="font-semibold text-gray-800">
                        {booking.pujaName || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Puja ID: {booking.pujaId || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Mantra: {booking.mantraOptionName || "-"}
                      </p>

                      <p
                        title={booking.mantraOptionId}
                        className="mt-1 text-[9px] text-gray-400"
                      >
                        Option ID: {booking.mantraOptionId || "-"}
                      </p>
                    </td>

                    {/* QUANTITY */}

                    <td className="whitespace-nowrap px-3 py-4">
                      <p className="font-semibold text-gray-800">
                        Qty: {booking.quantity ?? "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Unit: {formatAmount(booking.unitPrice)}
                      </p>
                    </td>

                    {/* AMOUNTS */}

                    <td className="min-w-[155px] px-3 py-4">
                      <SmallLine
                        label="Total"
                        value={formatAmount(booking.totalAmount)}
                      />

                      <SmallLine
                        label="Original"
                        value={formatAmount(booking.originalAmount)}
                      />

                      <SmallLine
                        label="Payable"
                        value={formatAmount(booking.payableAmount)}
                      />

                      <SmallLine
                        label="Discount"
                        value={formatAmount(booking.discountAmount)}
                      />

                      <SmallLine
                        label="Cashback"
                        value={formatAmount(booking.cashbackAmount)}
                      />

                      <SmallLine
                        label="Paid"
                        value={formatAmount(booking.finalPaidAmount)}
                      />
                    </td>

                    {/* COUPON */}

                    <td className="min-w-[130px] px-3 py-4">
                      <p className="font-semibold text-gray-700">
                        {booking.couponName || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Type: {booking.couponType || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Coupon ID: {booking.couponId || "-"}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold ${
                          booking.isCouponApplied
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {booking.isCouponApplied ? "Applied" : "Not Applied"}
                      </span>
                    </td>

                    {/* PAYMENT STATUS */}

                    <td className="px-3 py-4">
                      <StatusBadge status={booking.paymentStatus} />

                      <p className="mt-2 text-[10px] text-gray-500">
                        Order: {formatStatus(booking.paymentOrderStatus)}
                      </p>

                      <p className="mt-1 text-[9px] text-gray-400">
                        {booking.provider || "-"}
                      </p>
                    </td>

                    {/* BOOKING STATUS */}

                    <td className="px-3 py-4">
                      <StatusBadge status={booking.bookingStatus} />
                    </td>

                    {/* PAYMENT / INVOICE */}

                    <td className="min-w-[160px] px-3 py-4">
                      <SmallLine
                        label="Invoice"
                        value={booking.invoiceNo}
                      />

                      <SmallLine
                        label="Payment Order"
                        value={booking.paymentOrderId}
                      />

                      <SmallLine
                        label="Razorpay Order"
                        value={booking.razorpayOrderId}
                      />

                      <SmallLine
                        label="Payment ID"
                        value={booking.razorpayPaymentId}
                      />

                      <SmallLine
                        label="Paid At"
                        value={formatDate(booking.paidAt)}
                      />
                    </td>

                    {/* LOCATION */}

                    <td className="min-w-[150px] px-3 py-4">
                      <p
                        title={`${booking.city || ""}, ${booking.state || ""}, ${booking.country || ""}`}
                        className="max-w-[180px] truncate text-[11px] font-medium text-gray-700"
                      >
                        {[booking.city, booking.state, booking.country]
                          .filter(Boolean)
                          .join(", ") || "-"}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-400">
                        Platform: {booking.platform || "-"}
                      </p>
                    </td>

                    {/* TAX DETAILS */}

                    <td className="min-w-[135px] px-3 py-4">
                      <SmallLine
                        label="Taxable"
                        value={formatAmount(booking.taxableAmount)}
                      />

                      <SmallLine
                        label="GST Rate"
                        value={
                          booking.gstRate !== null &&
                          booking.gstRate !== undefined
                            ? `${booking.gstRate}%`
                            : "-"
                        }
                      />

                      <SmallLine
                        label="CGST"
                        value={formatAmount(booking.cgst)}
                      />

                      <SmallLine
                        label="SGST"
                        value={formatAmount(booking.sgst)}
                      />

                      <SmallLine
                        label="IGST"
                        value={formatAmount(booking.igst)}
                      />

                      <SmallLine
                        label="Total Tax"
                        value={formatAmount(booking.totalTax)}
                      />
                    </td>

                    {/* GATEWAY CHARGES */}

                    <td className="min-w-[130px] px-3 py-4">
                      <SmallLine
                        label="PG Charge"
                        value={formatAmount(booking.pgCharge)}
                      />

                      <SmallLine
                        label="PG Total"
                        value={formatAmount(booking.pgTotal)}
                      />

                      <SmallLine
                        label="Receivable"
                        value={formatAmount(booking.receivableAmount)}
                      />

                      <SmallLine
                        label="Payment Amount"
                        value={formatAmount(booking.paymentAmount)}
                      />
                    </td>

                    {/* BOOKING DATE */}

                    <td className="min-w-[140px] whitespace-nowrap px-3 py-4 text-[10px] text-gray-600">
                      {formatDate(booking.bookingDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE / TABLET CARDS */}

          <div className="space-y-3 lg:hidden">
            {bookings.map((booking, index) => (
              <article
                key={booking.id}
                className="rounded-xl border border-gray-200 p-4"
              >
                {/* CARD HEADER */}

                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400">
                      Booking #{(currentPage - 1) * PAGE_LIMIT + index + 1}
                    </p>

                    <h3 className="mt-1 text-sm font-bold text-gray-800">
                      {booking.pujaName || "-"}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {booking.userName || "-"} · {booking.userMobile || "-"}
                    </p>

                    <p className="mt-1 break-all text-[10px] text-gray-400">
                      User ID: {booking.userId || "-"}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-gray-800">
                      {formatAmount(booking.finalPaidAmount)}
                    </p>

                    <p className="mt-1 text-[9px] text-gray-400">
                      Final Paid
                    </p>
                  </div>
                </div>

                {/* STATUS */}

                <div className="mb-3 flex flex-wrap gap-2 border-b border-gray-100 pb-3">
                  <StatusBadge status={booking.paymentStatus} />
                  <StatusBadge status={booking.bookingStatus} />
                </div>

                {/* DETAILS GRID */}

                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  <Field label="Puja ID" value={booking.pujaId} />

                  <Field
                    label="Mantra Option"
                    value={booking.mantraOptionName}
                  />

                  <Field
                    label="Mantra Option ID"
                    value={booking.mantraOptionId}
                  />

                  <Field label="Quantity" value={booking.quantity} />

                  <Field
                    label="Unit Price"
                    value={formatAmount(booking.unitPrice)}
                  />

                  <Field
                    label="Total Amount"
                    value={formatAmount(booking.totalAmount)}
                  />

                  <Field
                    label="Original Amount"
                    value={formatAmount(booking.originalAmount)}
                  />

                  <Field
                    label="Payable Amount"
                    value={formatAmount(booking.payableAmount)}
                  />

                  <Field
                    label="Discount"
                    value={formatAmount(booking.discountAmount)}
                  />

                  <Field
                    label="Cashback"
                    value={formatAmount(booking.cashbackAmount)}
                  />

                  <Field
                    label="Payment Amount"
                    value={formatAmount(booking.paymentAmount)}
                  />

                  <Field
                    label="Payment Order Status"
                    value={formatStatus(booking.paymentOrderStatus)}
                  />

                  <Field label="Coupon" value={booking.couponName} />

                  <Field label="Coupon Type" value={booking.couponType} />

                  <Field label="Coupon ID" value={booking.couponId} />

                  <Field
                    label="Coupon Applied"
                    value={booking.isCouponApplied ? "Yes" : "No"}
                  />

                  <Field label="Invoice No." value={booking.invoiceNo} />

                  <Field label="Provider" value={booking.provider} />

                  <Field
                    label="Payment Order ID"
                    value={booking.paymentOrderId}
                  />

                  <Field
                    label="Razorpay Order ID"
                    value={booking.razorpayOrderId}
                  />

                  <Field
                    label="Razorpay Payment ID"
                    value={booking.razorpayPaymentId}
                  />

                  <Field
                    label="Paid At"
                    value={formatDate(booking.paidAt)}
                  />

                  <Field
                    label="Taxable Amount"
                    value={formatAmount(booking.taxableAmount)}
                  />

                  <Field
                    label="GST Rate"
                    value={
                      booking.gstRate !== null &&
                      booking.gstRate !== undefined
                        ? `${booking.gstRate}%`
                        : "-"
                    }
                  />

                  <Field label="CGST" value={formatAmount(booking.cgst)} />

                  <Field label="SGST" value={formatAmount(booking.sgst)} />

                  <Field label="IGST" value={formatAmount(booking.igst)} />

                  <Field
                    label="Total Tax"
                    value={formatAmount(booking.totalTax)}
                  />

                  <Field
                    label="PG Charge"
                    value={formatAmount(booking.pgCharge)}
                  />

                  <Field
                    label="PG Total"
                    value={formatAmount(booking.pgTotal)}
                  />

                  <Field
                    label="Receivable Amount"
                    value={formatAmount(booking.receivableAmount)}
                  />

                  <Field label="Platform" value={booking.platform} />

                  <Field
                    label="Location"
                    value={
                      [booking.city, booking.state, booking.country]
                        .filter(Boolean)
                        .join(", ") || "-"
                    }
                    className="col-span-2"
                  />

                  <Field
                    label="Booking Date"
                    value={formatDate(booking.bookingDate)}
                    className="col-span-2"
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* EMPTY */}

      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 py-14 text-center">
          <p className="text-sm font-semibold text-gray-600">
            No Puja bookings found
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Try changing your filters or resetting them.
          </p>
        </div>
      )}

      {/* PAGINATION */}

      {!loading && !error && totalPages > 0 && (
        <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Page{" "}
            <span className="font-semibold text-gray-800">
              {report?.currentPage || currentPage}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">
              {totalPages}
            </span>
            {" • "}
            Total: {total}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentPage <= 1 || isLoading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentPage >= totalPages || isLoading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}