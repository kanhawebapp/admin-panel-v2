
"use client";

import React, { useState } from "react";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import Image from "next/image";

export const GET_ASTROLOGER_GIFT_HISTORY = gql`
  query GetGiftHistory($page: Int!, $limit: Int!) {
    getGiftHistory(page: $page, limit: $limit) {
      totalCount
      currentPage
      totalPages

      financialSummary {
        totalGiftAmount
        totalAstrologerCommission
        totalDhwaniCommission
        configuredGiftCount
        unconfiguredGiftCount
        unconfiguredGiftAmount
        isCommissionSummaryComplete
      }

      data {
        id
        userName
        userMobile
        astrologerName
        astrologerDisplayName
        giftName
        giftImage
        giftPrice
        astrologerCommissionPercent
        dhwaniCommissionPercent
        astrologerCommissionAmount
        dhwaniCommissionAmount
        commissionConfigured
        createdAt
      }
    }
  }
`;

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export default function AstrologerGiftHistory() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // FILTER STATES
  const [filters, setFilters] = useState({
    fromDate: "",
    toDate: "",
    userName: "",
    astrologerName: "",
  });

  const [appliedFilters, setAppliedFilters] = useState({
    fromDate: "",
    toDate: "",
    userName: "",
    astrologerName: "",
  });

  const { data, loading, error, refetch } = useQuery(
    GET_ASTROLOGER_GIFT_HISTORY,
    {
      variables: { page, limit },
      fetchPolicy: "network-only",
    }
  );

  const response = data?.getGiftHistory;

  const history = response?.data || [];
  const summary = response?.financialSummary;

  const totalCount = response?.totalCount || 0;
  const totalPages = Math.max(1, response?.totalPages || 1);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
  };

  // BACKEND IMAGE URL
  const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL
    ? new URL(process.env.NEXT_PUBLIC_API_BASE_URL).origin
    : "";

  // APPLY FILTERS
  const filteredHistory = history.filter((item) => {
    // USER NAME FILTER
    const userNameMatch = (item.userName || "")
      .toLowerCase()
      .includes(appliedFilters.userName.toLowerCase().trim());

    // ASTROLOGER NAME FILTER
    const astrologerName = (
      item.astrologerDisplayName || item.astrologerName || ""
    ).toLowerCase();

    const astrologerNameMatch = astrologerName.includes(
      appliedFilters.astrologerName.toLowerCase().trim()
    );

    // DATE FILTER (INDIAN TIMEZONE)
    const itemDate = item.createdAt
      ? new Date(item.createdAt).toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        })
      : "";

    const fromDateMatch =
      !appliedFilters.fromDate ||
      (itemDate && itemDate >= appliedFilters.fromDate);

    const toDateMatch =
      !appliedFilters.toDate ||
      (itemDate && itemDate <= appliedFilters.toDate);

    return (
      userNameMatch &&
      astrologerNameMatch &&
      fromDateMatch &&
      toDateMatch
    );
  });

  // APPLY FILTER BUTTON
  const handleApplyFilters = () => {
    if (
      filters.fromDate &&
      filters.toDate &&
      filters.fromDate > filters.toDate
    ) {
      alert("From date cannot be greater than To date.");
      return;
    }

    setAppliedFilters({ ...filters });
  };

  // RESET FILTER BUTTON
  const handleResetFilters = () => {
    const emptyFilters = {
      fromDate: "",
      toDate: "",
      userName: "",
      astrologerName: "",
    };

    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Gift History
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Track gift transactions, astrologer earnings and Dhwani commissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={loading}
          className="rounded-lg border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-700 transition hover:bg-purple-100 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* FILTER SECTION */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">
              Filter Gift History
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Search transactions by date, user or astrologer.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="text-sm font-semibold text-red-500 transition hover:text-red-700"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* FROM DATE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              From Date
            </label>

            <input
              type="date"
              value={filters.fromDate}
              max={filters.toDate || undefined}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  fromDate: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          {/* TO DATE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              To Date
            </label>

            <input
              type="date"
              value={filters.toDate}
              min={filters.fromDate || undefined}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  toDate: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          {/* USER NAME */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              User Name
            </label>

            <input
              type="text"
              placeholder="Search user name..."
              value={filters.userName}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  userName: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          {/* ASTROLOGER NAME */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Astrologer Name
            </label>

            <input
              type="text"
              placeholder="Search astrologer..."
              value={filters.astrologerName}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  astrologerName: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

        </div>

        {/* FILTER BUTTONS */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">

          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={handleApplyFilters}
            className="rounded-lg bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-700"
          >
            Apply Filters
          </button>

        </div>

      </div>

      {/* FINANCIAL SUMMARY */}
      {summary && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <SummaryCard
            title="Total Gift Amount"
            amount={formatCurrency(summary.totalGiftAmount)}
            subtitle={`${summary.configuredGiftCount + summary.unconfiguredGiftCount} Total Gifts`}
            icon="🎁"
            color="purple"
          />

          <SummaryCard
            title="Astrologer Commission"
            amount={formatCurrency(summary.totalAstrologerCommission)}
            subtitle="Total astrologer earnings"
            icon="👨‍🚀"
            color="green"
          />

          <SummaryCard
            title="Dhwani Commission"
            amount={formatCurrency(summary.totalDhwaniCommission)}
            subtitle="Platform earnings"
            icon="💰"
            color="blue"
          />

          <SummaryCard
            title="Unconfigured Gifts"
            amount={summary.unconfiguredGiftCount}
            subtitle={`${formatCurrency(summary.unconfiguredGiftAmount)} pending commission`}
            icon="⚠️"
            color="orange"
          />

        </div>
      )}

      {/* COMMISSION STATUS */}
      {summary && (
        <div
          className={`flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            summary.isCommissionSummaryComplete
              ? "border-green-200 bg-green-50"
              : "border-orange-200 bg-orange-50"
          }`}
        >
          <div>
            <p className="text-sm font-semibold text-gray-800">
              Commission Configuration Status
            </p>

            <p className="mt-1 text-xs text-gray-600">
              {summary.isCommissionSummaryComplete
                ? "All gift transactions have configured commission details."
                : "Some gift transactions are missing commission configuration."}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
              summary.isCommissionSummaryComplete
                ? "bg-green-100 text-green-700"
                : "bg-orange-100 text-orange-700"
            }`}
          >
            {summary.isCommissionSummaryComplete
              ? "Complete"
              : "Incomplete"}
          </span>
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h3 className="font-semibold text-gray-800">
              All Gift Transactions
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Gift and commission breakdown
            </p>
          </div>

          <span className="w-fit rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
            {filteredHistory.length} Records
          </span>

        </div>

        {loading ? (

          <div className="flex flex-col items-center justify-center gap-3 p-12">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />

            <p className="text-sm text-gray-500">
              Loading gift history...
            </p>
          </div>

        ) : error ? (

          <div className="p-10 text-center">
            <p className="font-medium text-red-600">
              Failed to load gift history.
            </p>

            <button
              onClick={() => refetch()}
              className="mt-3 rounded-lg bg-purple-600 px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>

        ) : filteredHistory.length === 0 ? (

          <div className="p-12 text-center">
            <div className="text-4xl">🎁</div>

            <h3 className="mt-3 font-semibold text-gray-800">
              No Matching Gifts Found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your filters or reset them to see all gift transactions.
            </p>

            <button
              onClick={handleResetFilters}
              className="mt-4 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
            >
              Clear Filters
            </button>
          </div>

        ) : (

          <>

            {/* TABLE */}
            <div className="overflow-x-auto">

              <table className="w-full min-w-[1250px] text-left">

                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                  <tr>
                    <th className="px-5 py-4">#</th>
                    <th className="px-5 py-4">Sender</th>
                    <th className="px-5 py-4">Receiver</th>
                    <th className="px-5 py-4">Gift Details</th>
                    <th className="px-5 py-4">Gift Price</th>
                    <th className="px-5 py-4">Astrologer Commission</th>
                    <th className="px-5 py-4">Dhwani Commission</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date & Time</th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-gray-100">

                  {filteredHistory.map((item, index) => (

                    <tr
                      key={item.id}
                      className="transition hover:bg-purple-50/40"
                    >

                      {/* INDEX */}
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {(page - 1) * limit + index + 1}
                      </td>

                      {/* SENDER */}
                      <td className="px-5 py-4">
                        <p className="whitespace-nowrap text-sm font-semibold text-gray-800">
                          {item.userName || "N/A"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {item.userMobile || "N/A"}
                        </p>
                      </td>

                      {/* RECEIVER */}
                      <td className="px-5 py-4">
                        <p className="whitespace-nowrap text-sm font-semibold text-gray-800">
                          {item.astrologerDisplayName ||
                            item.astrologerName ||
                            "N/A"}
                        </p>

                        {item.astrologerDisplayName && (
                          <p className="mt-1 text-xs text-gray-400">
                            {item.astrologerName || ""}
                          </p>
                        )}
                      </td>

                      {/* GIFT DETAILS */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">

                          {item.giftImage ? (

                            <Image
                              src={
                                item.giftImage.startsWith("http")
                                  ? item.giftImage
                                  : `${backendUrl}${item.giftImage}`
                              }
                              alt={item.giftName || "Gift"}
                              width={44}
                              height={44}
                              unoptimized
                              className="h-11 w-11 rounded-lg border border-gray-100 bg-gray-50 object-contain p-1"
                            />

                          ) : (

                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-xl">
                              🎁
                            </div>

                          )}

                          <span className="text-sm font-semibold text-gray-800">
                            {item.giftName || "N/A"}
                          </span>

                        </div>
                      </td>

                      {/* GIFT PRICE */}
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-purple-50 px-3 py-1.5 text-sm font-bold text-purple-700">
                          {formatCurrency(item.giftPrice)}
                        </span>
                      </td>

                      {/* ASTROLOGER COMMISSION */}
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-green-700">
                          {formatCurrency(item.astrologerCommissionAmount)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {item.astrologerCommissionPercent ?? 0}% Commission
                        </p>
                      </td>

                      {/* DHWANI COMMISSION */}
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-blue-700">
                          {formatCurrency(item.dhwaniCommissionAmount)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {item.dhwaniCommissionPercent ?? 0}% Commission
                        </p>
                      </td>

                      {/* CONFIGURATION STATUS */}
                      <td className="px-5 py-4">

                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                            item.commissionConfigured
                              ? "bg-green-50 text-green-700"
                              : "bg-orange-50 text-orange-700"
                          }`}
                        >
                          {item.commissionConfigured
                            ? "Configured"
                            : "Not Configured"}
                        </span>

                      </td>

                      {/* DATE */}
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                        {formatDate(item.createdAt)}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* PAGINATION */}
            <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-center gap-2 text-sm text-gray-500">

                <span>Show</span>

                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 outline-none"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>

                <span>per page</span>

              </div>

              <div className="flex items-center justify-between gap-3">

                <span className="text-sm font-medium text-gray-600">
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>

            </div>

          </>

        )}

      </div>

    </div>
  );
}

// SUMMARY CARD
function SummaryCard({ title, amount, subtitle, icon, color }) {

  const styles = {
    purple: "bg-purple-50 text-purple-700",
    green: "bg-green-50 text-green-700",
    blue: "bg-blue-50 text-blue-700",
    orange: "bg-orange-50 text-orange-700",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {amount}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${styles[color]}`}
        >
          {icon}
        </div>

      </div>

      <p className="mt-3 text-xs text-gray-500">
        {subtitle}
      </p>

    </div>
  );
}
