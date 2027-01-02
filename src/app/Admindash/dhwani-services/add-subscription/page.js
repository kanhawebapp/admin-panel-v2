
"use client";

import { useState } from "react";
import {
  useMutation,
  useQuery,
  useLazyQuery,
} from "@apollo/client/react";
import toast from "react-hot-toast";

import DataTable from "@/components/utils/DataTable";
import { usePermissions } from "@/context/PermissionContext";
import { useActionHandler } from "@/hooks/useActionHandler";

import ConfirmModal from "@/components/Custom/ConfirmModal";
import ProtectedActionButton from "@/components/Custom/ActionButton";
import CustomInput from "@/components/Custom/CustomInput";

import {
  CREATE_SUBSCRIPTION_PLAN,
  DELETE_SUBSCRIPTION_PLAN,
  GET_SUBSCRIPTION_PLANS,
  UPDATE_SUBSCRIPTION_PLAN,
  GET_ASTRO_LIST,
  SAVE_SUBSCRIPTION_PLAN_ASTROLOGERS,
  GET_SUBSCRIPTION_PLAN_ASTROLOGERS,
} from "@/app/graphQL/astroHiring";

const initialForm = {
  name: "",
  code: "",
  description: "",
  price: "",
  currency: "INR",
  validityDays: "",
  unlimitedSessions: false,
  sessionsPerPeriod: "",
  quotaPeriod: "LIFETIME",
  maxMinutesPerSession: "",
  allowedServices: [],
  badge: "",
  sortOrder: 0,
  isPopular: false,
  isActive: true,
};

const serviceOptions = ["CHAT", "CALL"];
const quotaOptions = ["UNLIMITED", "WEEKLY", "MONTHLY"];

export default function SubscriptionPlanManager() {
  const { can, isSuperAdmin } = usePermissions();

  const {
    confirmState,
    setConfirmState,
    executeAction,
    handleConfirm,
  } = useActionHandler();

  // --------------------------------------------------
  // Subscription Plan Modal State
  // --------------------------------------------------

  const [openModal, setOpenModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  // Permissions
  const canCreate =
    isSuperAdmin || can("subscriptionPlans", "create");

  const canUpdate =
    isSuperAdmin || can("subscriptionPlans", "update");

  // --------------------------------------------------
  // Get Subscription Plans
  // --------------------------------------------------

  const {
    data,
    loading,
    error,
    refetch,
  } = useQuery(GET_SUBSCRIPTION_PLANS, {
    variables: {
      page: 1,
      limit: 10,
    },
    fetchPolicy: "network-only",
  });

  const plans = data?.getSubscriptionPlan?.data || [];
  const totalCount = data?.getSubscriptionPlan?.totalCount || 0;

  // --------------------------------------------------
  // Subscription Plan Mutations
  // --------------------------------------------------

  const [createPlan] = useMutation(CREATE_SUBSCRIPTION_PLAN);
  const [updatePlan] = useMutation(UPDATE_SUBSCRIPTION_PLAN);
  const [deletePlan] = useMutation(DELETE_SUBSCRIPTION_PLAN);

  // --------------------------------------------------
  // Astrologer Mapping State
  // --------------------------------------------------

  const [mappingOpen, setMappingOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [mappedAstrologers, setMappedAstrologers] = useState([]);
  const [mappingLoading, setMappingLoading] = useState(false);
  const [savingMappings, setSavingMappings] = useState(false);

  // Price input is visible only for Dhwani Unlimited
  const showAstrologerPrice =
    selectedPlan?.name?.trim().toLowerCase() === "dhwani unlimited";

  // --------------------------------------------------
  // Get Astrologer List
  // --------------------------------------------------

  const {
    data: astroData,
    loading: astroLoading,
  } = useQuery(GET_ASTRO_LIST, {
    variables: {
      searchInput: {
        page: 1,
        limit: 50,
      },
    },
    fetchPolicy: "cache-and-network",
  });

  const astrologers =
    astroData?.getAstrologerListBySearch?.data || [];

  // --------------------------------------------------
  // Get Existing Plan Astrologer Mappings
  // --------------------------------------------------

  const [getPlanAstrologers] = useLazyQuery(
    GET_SUBSCRIPTION_PLAN_ASTROLOGERS,
    {
      fetchPolicy: "network-only",
    }
  );

  // --------------------------------------------------
  // Save Plan Astrologer Mappings
  // --------------------------------------------------

  const [savePlanAstrologers] = useMutation(
    SAVE_SUBSCRIPTION_PLAN_ASTROLOGERS
  );

  // --------------------------------------------------
  // Open Mapping Modal
  // --------------------------------------------------

  const openMappingModal = async (plan) => {
    setSelectedPlan(plan);
    setMappedAstrologers([]);
    setMappingOpen(true);
    setMappingLoading(true);

    try {
      const { data } = await getPlanAstrologers({
        variables: {
          planId: plan.id,
        },
      });

      const existingMappings =
        data?.getSubscriptionPlanAstrologers || [];

      setMappedAstrologers(
        existingMappings.map((item) => ({
          astrologerId: item.astrologer.id,
          displayName: item.astrologer.displayName,
          price: String(item.price ?? 0),
        }))
      );
    } catch (err) {
      console.error("Fetch Plan Astrologers Error:", err);
      toast.error(
        err.message || "Failed to fetch mapped astrologers"
      );
    } finally {
      setMappingLoading(false);
    }
  };

  // --------------------------------------------------
  // Close Mapping Modal
  // --------------------------------------------------

  const closeMappingModal = () => {
    if (savingMappings) return;

    setMappingOpen(false);
    setSelectedPlan(null);
    setMappedAstrologers([]);
  };

  // --------------------------------------------------
  // Select / Deselect Astrologer
  // --------------------------------------------------

  const handleAstrologerSelect = (astro) => {
    setMappedAstrologers((prev) => {
      const alreadySelected = prev.some(
        (item) => item.astrologerId === astro.id
      );

      if (alreadySelected) {
        return prev.filter(
          (item) => item.astrologerId !== astro.id
        );
      }

      return [
        ...prev,
        {
          astrologerId: astro.id,
          displayName: astro.displayName,
          price: "",
        },
      ];
    });
  };

  // --------------------------------------------------
  // Astrologer Price Change
  // --------------------------------------------------

  const handleAstrologerPriceChange = (astrologerId, price) => {
    setMappedAstrologers((prev) =>
      prev.map((item) =>
        item.astrologerId === astrologerId
          ? { ...item, price }
          : item
      )
    );
  };

  // --------------------------------------------------
  // Save Astrologer Mappings
  // --------------------------------------------------

  const handleSaveMappings = async () => {
    if (!selectedPlan?.id) {
      toast.error("Subscription plan ID not found");
      return;
    }

    if (mappedAstrologers.length === 0) {
      toast.error("Please select at least one astrologer");
      return;
    }

    // Validate price only for Dhwani Unlimited
    if (showAstrologerPrice) {
      const invalid = mappedAstrologers.find(
        (item) =>
          item.price === "" ||
          !Number.isFinite(Number(item.price)) ||
          Number(item.price) < 0
      );

      if (invalid) {
        toast.error(
          "Please enter valid price for all astrologers"
        );
        return;
      }
    }

    const payload = {
      planId: selectedPlan.id,
      astrologers: mappedAstrologers.map((item) => ({
        astrologerId: item.astrologerId,
        price: showAstrologerPrice
          ? Number(item.price)
          : 0,
      })),
    };

    try {
      setSavingMappings(true);

      await savePlanAstrologers({
        variables: payload,
      });

      toast.success("Astrologers mapped successfully");

      setMappingOpen(false);
      setSelectedPlan(null);
      setMappedAstrologers([]);
    } catch (err) {
      console.error("Save Plan Astrologers Error:", err);

      toast.error(
        err.message || "Failed to save astrologer mappings"
      );
    } finally {
      setSavingMappings(false);
    }
  };

  // --------------------------------------------------
  // Common Form Change
  // --------------------------------------------------

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // --------------------------------------------------
  // Reset Form
  // --------------------------------------------------

  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingPlan(null);
  };

  // --------------------------------------------------
  // Create Plan
  // --------------------------------------------------

  const handleCreate = () => {
    resetForm();
    setOpenModal(true);
  };

  // --------------------------------------------------
  // Edit Plan
  // --------------------------------------------------

  const handleEdit = (plan) => {
    setEditingPlan(plan);

    setForm({
      name: plan.name || "",
      code: plan.code || "",
      description: plan.description || "",
      price: plan.price ?? "",
      currency: plan.currency || "INR",
      validityDays: plan.validityDays ?? "",
      unlimitedSessions: plan.unlimitedSessions ?? false,
      sessionsPerPeriod: plan.sessionsPerPeriod ?? "",
      quotaPeriod: plan.quotaPeriod || "LIFETIME",
      maxMinutesPerSession: plan.maxMinutesPerSession ?? "",
      allowedServices: plan.allowedServices || [],
      badge: plan.badge || "",
      sortOrder: plan.sortOrder ?? 0,
      isPopular: plan.isPopular ?? false,
      isActive: plan.isActive ?? true,
    });

    setOpenModal(true);
  };

  // --------------------------------------------------
  // Services Selection
  // --------------------------------------------------

  const handleServiceChange = (service) => {
    setForm((prev) => ({
      ...prev,
      allowedServices: prev.allowedServices.includes(service)
        ? prev.allowedServices.filter(
            (item) => item !== service
          )
        : [...prev.allowedServices, service],
    }));
  };

  // --------------------------------------------------
  // Validate Subscription Plan Form
  // --------------------------------------------------

  const validateForm = () => {
    if (!form.name.trim()) {
      toast.error("Plan name is required");
      return false;
    }

    if (!form.code.trim()) {
      toast.error("Plan code is required");
      return false;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      toast.error("Enter a valid price");
      return false;
    }

    if (
      form.validityDays === "" ||
      !Number.isInteger(Number(form.validityDays)) ||
      Number(form.validityDays) <= 0
    ) {
      toast.error("Enter valid validity days");
      return false;
    }

    if (
      !form.unlimitedSessions &&
      (
        form.sessionsPerPeriod === "" ||
        !Number.isInteger(Number(form.sessionsPerPeriod)) ||
        Number(form.sessionsPerPeriod) <= 0
      )
    ) {
      toast.error("Enter valid sessions per period");
      return false;
    }

    if (
      form.maxMinutesPerSession === "" ||
      !Number.isFinite(Number(form.maxMinutesPerSession)) ||
      Number(form.maxMinutesPerSession) <= 0
    ) {
      toast.error("Enter maximum session minutes");
      return false;
    }

    if (form.allowedServices.length === 0) {
      toast.error("Select at least one service");
      return false;
    }

    return true;
  };

  // --------------------------------------------------
  // Create / Update Subscription Plan
  // --------------------------------------------------

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);

      const input = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        price: Number(form.price),
        currency: form.currency,
        validityDays: Number(form.validityDays),
        unlimitedSessions: form.unlimitedSessions,
        sessionsPerPeriod: form.unlimitedSessions
          ? null
          : Number(form.sessionsPerPeriod),
        quotaPeriod: form.quotaPeriod,
        maxMinutesPerSession: Number(
          form.maxMinutesPerSession
        ),
        allowedServices: form.allowedServices,
        badge: form.badge.trim() || null,
        sortOrder: Number(form.sortOrder),
        isPopular: form.isPopular,
        isActive: form.isActive,
      };

      if (editingPlan) {
        await updatePlan({
          variables: {
            id: editingPlan.id,
            input,
          },
        });

        toast.success(
          "Subscription plan updated successfully"
        );
      } else {
        await createPlan({
          variables: {
            input,
          },
        });

        toast.success(
          "Subscription plan created successfully"
        );
      }

      setOpenModal(false);
      resetForm();

      await refetch();
    } catch (err) {
      console.error("Subscription Plan Error:", err);

      toast.error(
        err.message || "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // Date Formatter
  // --------------------------------------------------

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  // --------------------------------------------------
  // Table Columns
  // --------------------------------------------------

  const columns = [
    {
      header: "Plan",
      render: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-gray-500">{row.code}</p>
        </div>
      ),
    },
    {
      header: "Price",
      render: (row) => (
        <span>
          {row.currency} {row.price}
        </span>
      ),
    },
    {
      header: "Validity",
      render: (row) => `${row.validityDays} Days`,
    },
    {
      header: "Sessions",
      render: (row) =>
        row.unlimitedSessions
          ? "Unlimited"
          : (row.sessionsPerPeriod ?? 0),
    },
    {
      header: "Quota",
      accessor: "quotaPeriod",
    },
    {
      header: "Services",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {(row.allowedServices || []).map((service) => (
            <span
              key={service}
              className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full"
            >
              {service}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: "Subscribers",
      accessor: "totalSubscriptions",
    },
    {
      header: "Status",
      render: (row) => (
        <span
          className={`text-xs font-medium ${
            row.isActive
              ? "text-green-600"
              : "text-red-500"
          }`}
        >
          {row.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      header: "Created At",
      render: (row) => formatDate(row.createdAt),
    },
    {
      header: "Actions",
      render: (row) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => openMappingModal(row)}
            className="px-3 py-1 text-xs bg-green-600 text-white rounded-full"
          >
            Map
          </button>

          {canUpdate && (
            <button
              onClick={() => handleEdit(row)}
              className="px-3 py-1 text-xs bg-blue-500 text-white rounded-full"
            >
              Edit
            </button>
          )}

          <ProtectedActionButton
            module="subscriptionPlans"
            action="delete"
            executeAction={executeAction}
            mutationFn={deletePlan}
            variables={{ id: row.id }}
            onSuccess={async () => {
              await refetch();
              toast.success("Subscription plan deleted");
            }}
            className="px-3 py-1 text-xs bg-red-500 text-white rounded-full"
          >
            Delete
          </ProtectedActionButton>
        </div>
      ),
    },
  ];

  // --------------------------------------------------
  // Loading / Error
  // --------------------------------------------------

  if (loading) {
    return (
      <p className="p-10">
        Loading subscription plans...
      </p>
    );
  }

  if (error) {
    return (
      <p className="p-10 text-red-500">
        {error.message}
      </p>
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="p-6 md:p-10 space-y-6">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">
            Subscription Plans
          </h1>

          <p className="text-sm text-gray-500">
            Total Plans: {totalCount}
          </p>
        </div>

        <button
          disabled={!canCreate}
          onClick={handleCreate}
          className="px-5 py-2 bg-yellow-500 text-black rounded-full disabled:opacity-50"
        >
          + Add Plan
        </button>
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        open={!!confirmState}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirm}
      />

      {/* Subscription Plans Table */}
      <DataTable
        columns={columns}
        data={plans}
      />

      {/* --------------------------------------------------
          Astrologer Mapping Modal
      -------------------------------------------------- */}

      {mappingOpen && (
        <div className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl shadow-xl p-6 space-y-5">

            {/* Header */}
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h2 className="text-xl font-semibold">
                  Map Astrologers
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Plan: {selectedPlan?.name}
                </p>

                {showAstrologerPrice && (
                  <p className="text-xs text-purple-600 mt-1">
                    Enter individual astrologer prices.
                  </p>
                )}
              </div>

              <button
                onClick={closeMappingModal}
                disabled={savingMappings}
                className="text-xl text-gray-500 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {/* Astrologer List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {astroLoading || mappingLoading ? (
                <p className="text-center py-5 col-span-2">
                  {mappingLoading
                    ? "Loading existing mappings..."
                    : "Loading astrologers..."}
                </p>
              ) : (
                astrologers.map((astro) => {
                  const selected = mappedAstrologers.find(
                    (item) =>
                      item.astrologerId === astro.id
                  );

                  return (
                    <div
                      key={astro.id}
                      className="border border-gray-200 rounded-2xl p-3 flex flex-col gap-3"
                    >
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!selected}
                          onChange={() =>
                            handleAstrologerSelect(astro)
                          }
                          className="w-4 h-4 accent-purple-600"
                        />

                        <span className="font-medium text-sm">
                          {astro.displayName}
                        </span>
                      </label>

                      {/* Price only for Dhwani Unlimited */}
                      {selected && showAstrologerPrice && (
                        <div className="w-full">
                          <label className="block text-xs text-gray-500 mb-1">
                            Astrologer Price
                          </label>

                          <input
                            type="number"
                            min="0"
                            placeholder="Enter price"
                            value={selected.price}
                            onChange={(e) =>
                              handleAstrologerPriceChange(
                                astro.id,
                                e.target.value
                              )
                            }
                            className="w-full border border-purple-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500"
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {!astroLoading &&
                !mappingLoading &&
                astrologers.length === 0 && (
                  <p className="text-center text-gray-500 py-5 col-span-2">
                    No astrologers found.
                  </p>
                )}
            </div>

            {/* Selected Count */}
            <p className="text-sm text-gray-500">
              Selected Astrologers: {mappedAstrologers.length}
            </p>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t pt-4">
              <button
                onClick={closeMappingModal}
                disabled={savingMappings}
                className="px-5 py-2 border rounded-full disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveMappings}
                disabled={
                  mappedAstrologers.length === 0 ||
                  mappingLoading ||
                  astroLoading ||
                  savingMappings
                }
                className="px-5 py-2 bg-green-600 text-white rounded-full disabled:opacity-50"
              >
                {savingMappings
                  ? "Saving..."
                  : "Save Mapping"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --------------------------------------------------
          Create / Edit Subscription Plan Modal
      -------------------------------------------------- */}

      {openModal && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl p-6 space-y-6">

            {/* Modal Header */}
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h2 className="text-xl font-semibold">
                  {editingPlan
                    ? "Edit Subscription Plan"
                    : "Create Subscription Plan"}
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Configure your subscription plan details
                </p>
              </div>

              <button
                onClick={() => {
                  setOpenModal(false);
                  resetForm();
                }}
                className="text-xl text-gray-500"
              >
                ✕
              </button>
            </div>

            {/* Basic Information */}
            <section className="space-y-4">
              <h3 className="font-semibold text-purple-700">
                Basic Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <CustomInput
                  label="Plan Name"
                  type="text"
                  placeholder="Enter plan name"
                  value={form.name}
                  onChange={(e) =>
                    handleChange("name", e.target.value)
                  }
                />

                <CustomInput
                  label="Plan Code"
                  type="text"
                  placeholder="e.g. BASIC_MONTHLY"
                  value={form.code}
                  onChange={(e) =>
                    handleChange("code", e.target.value)
                  }
                />

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    Description
                  </label>

                  <textarea
                    placeholder="Enter plan description"
                    value={form.description}
                    onChange={(e) =>
                      handleChange(
                        "description",
                        e.target.value
                      )
                    }
                    rows={3}
                    className="w-full border border-purple-200 rounded-xl p-3 text-sm outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </section>

            {/* Pricing */}
            <section className="space-y-4">
              <h3 className="font-semibold text-purple-700">
                Pricing & Validity
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <CustomInput
                  label="Price"
                  type="number"
                  placeholder="Enter price"
                  value={form.price}
                  onChange={(e) =>
                    handleChange("price", e.target.value)
                  }
                />

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Currency
                  </label>

                  <select
                    value={form.currency}
                    onChange={(e) =>
                      handleChange("currency", e.target.value)
                    }
                    className="w-full border border-purple-200 rounded-xl p-3 text-sm"
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                  </select>
                </div>

                <CustomInput
                  label="Validity Days"
                  type="number"
                  placeholder="e.g. 30"
                  value={form.validityDays}
                  onChange={(e) =>
                    handleChange(
                      "validityDays",
                      e.target.value
                    )
                  }
                />

                <CustomInput
                  label="Sort Order"
                  type="number"
                  placeholder="e.g. 1"
                  value={form.sortOrder}
                  onChange={(e) =>
                    handleChange("sortOrder", e.target.value)
                  }
                />
              </div>
            </section>

            {/* Sessions */}
            <section className="space-y-4">
              <h3 className="font-semibold text-purple-700">
                Session Configuration
              </h3>

              <CustomInput
                label="Unlimited Sessions"
                type="checkbox"
                checked={form.unlimitedSessions}
                onChange={(e) =>
                  handleChange(
                    "unlimitedSessions",
                    e.target.checked
                  )
                }
              />

              {!form.unlimitedSessions && (
                <CustomInput
                  label="Sessions Per Period"
                  type="number"
                  placeholder="e.g. 3"
                  value={form.sessionsPerPeriod}
                  onChange={(e) =>
                    handleChange(
                      "sessionsPerPeriod",
                      e.target.value
                    )
                  }
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Quota Period
                  </label>

                  <select
                    value={form.quotaPeriod}
                    onChange={(e) =>
                      handleChange(
                        "quotaPeriod",
                        e.target.value
                      )
                    }
                    className="w-full border border-purple-200 rounded-xl p-3 text-sm"
                  >
                    {quotaOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <CustomInput
                  label="Max Minutes Per Session"
                  type="number"
                  placeholder="e.g. 15"
                  value={form.maxMinutesPerSession}
                  onChange={(e) =>
                    handleChange(
                      "maxMinutesPerSession",
                      e.target.value
                    )
                  }
                />
              </div>
            </section>

            {/* Services */}
            <section className="space-y-3">
              <h3 className="font-semibold text-purple-700">
                Allowed Services
              </h3>

              <div className="flex gap-6 flex-wrap">
                {serviceOptions.map((service) => (
                  <CustomInput
                    key={service}
                    label={service}
                    type="checkbox"
                    checked={form.allowedServices.includes(
                      service
                    )}
                    onChange={() =>
                      handleServiceChange(service)
                    }
                  />
                ))}
              </div>
            </section>

            {/* Display Settings */}
            <section className="space-y-4">
              <h3 className="font-semibold text-purple-700">
                Display Settings
              </h3>

              <CustomInput
                label="Badge"
                type="text"
                placeholder="e.g. STARTER, MOST POPULAR"
                value={form.badge}
                onChange={(e) =>
                  handleChange("badge", e.target.value)
                }
              />

              <div className="flex flex-wrap gap-6">

                <CustomInput
                  label="Popular Plan"
                  type="checkbox"
                  checked={form.isPopular}
                  onChange={(e) =>
                    handleChange(
                      "isPopular",
                      e.target.checked
                    )
                  }
                />

                <CustomInput
                  label="Active Plan"
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    handleChange(
                      "isActive",
                      e.target.checked
                    )
                  }
                />
              </div>
            </section>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t pt-4">

              <button
                onClick={() => {
                  setOpenModal(false);
                  resetForm();
                }}
                className="px-5 py-2 border rounded-full"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2 bg-black text-white rounded-full disabled:opacity-50"
              >
                {submitting
                  ? "Processing..."
                  : editingPlan
                    ? "Update Plan"
                    : "Create Plan"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
