
"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_HEALING_ENQUIRIES } from "@/app/graphQL/homeGql";

const PAGE_SIZE = 10;

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDob = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function HealingEnquiriesPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const { data, loading, error, refetch } = useQuery(
    GET_HEALING_ENQUIRIES,
    {
      variables: {
        search: debouncedSearch || null,
        startDate: startDate || null,
        endDate: endDate || null,
        page,
        limit: PAGE_SIZE,
      },
      fetchPolicy: "cache-and-network",
    }
  );

  const response = data?.getHealingEnquiries;
  const enquiries = response?.enquiries || [];
  const stats = response?.stats || {
    total: 0,
    today: 0,
    thisMonth: 0,
  };

  const totalPages = response?.totalPages || 0;

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const handleDateChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#f7f7fb] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Healing Enquiries
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage and track all incoming healing enquiries.
            </p>
          </div>

          <button
            onClick={() => refetch()}
            disabled={loading}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Enquiries"
            value={stats.total}
            description="All-time enquiries"
          />

          <StatCard
            title="Today's Enquiries"
            value={stats.today}
            description="Received today"
          />

          <StatCard
            title="This Month"
            value={stats.thisMonth}
            description="Received this month"
          />
        </div>

        {/* Filters */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone or concern..."
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-500 md:col-span-2"
            />

            <input
              type="date"
              value={startDate}
              onChange={handleDateChange(setStartDate)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-500"
            />

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={handleDateChange(setEndDate)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-purple-500"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-gray-500">
              {response?.totalRecords ?? 0} matching enquiries
            </p>

            <button
              onClick={clearFilters}
              className="text-sm font-medium text-purple-600 hover:text-purple-800"
            >
              Clear filters
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">
              Enquiry Records
            </h2>

            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
              ENQUIRY
            </span>
          </div>

          {error && (
            <div className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error.message}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">DOB</th>
                  <th className="px-5 py-4">Gender</th>
                  <th className="px-5 py-4">Concern</th>
                  <th className="px-5 py-4">Received At</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading && enquiries.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-gray-500">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : enquiries.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-gray-500">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  enquiries.map((item, index) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 text-gray-500">
                        {(page - 1) * PAGE_SIZE + index + 1}
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-900">
                        {item.name}
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        <a
                          href={`tel:${item.phone}`}
                          className="hover:text-purple-600"
                        >
                          {item.phone}
                        </a>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDob(item.dob)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {item.gender || "—"}
                      </td>

                      <td className="max-w-[220px] px-5 py-4">
                        <p className="truncate text-gray-600" title={item.concern}>
                          {item.concern || "—"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {formatDate(item.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedEnquiry(item)}
                          className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Page {response?.currentPage || 1} of {totalPages || 1}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages || loading || totalPages === 0}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiry Details Modal */}
      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Enquiry Details
              </h2>

              <button
                onClick={() => setSelectedEnquiry(null)}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <Detail label="Name" value={selectedEnquiry.name} />
              <Detail label="Phone" value={selectedEnquiry.phone} />
              <Detail label="Date of Birth" value={formatDob(selectedEnquiry.dob)} />
              <Detail label="Gender" value={selectedEnquiry.gender || "—"} />
              <Detail label="Received At" value={formatDate(selectedEnquiry.createdAt)} />

              <div>
                <p className="mb-1 text-xs font-semibold uppercase text-gray-400">
                  Concern
                </p>
                <p className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                  {selectedEnquiry.concern || "—"}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <a
                href={`tel:${selectedEnquiry.phone}`}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
              >
                Call Enquirer
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, description }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-gray-800">{value || "—"}</p>
    </div>
  );
}
