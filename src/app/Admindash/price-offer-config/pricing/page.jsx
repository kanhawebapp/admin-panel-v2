
"use client";

import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const GET_PRICE = gql`
  query {
    getAdminPreviewPrice {
      chatPrice
      callPrice
      isOfferApplied
    }
  }
`;

const GET_CONFIG = gql`
  query {
    getPricingConfig {
      isGlobalOfferEnabled
      globalChatPrice
      globalCallPrice
      globalTime

      isFirstOfferEnabled
      firstChatPrice
      firstCallPrice
      firstTime

      isSecondOfferEnabled
      secondChatPrice
      secondCallPrice
      secondTime
    }
  }
`;

const UPDATE_CONFIG = gql`
  mutation UpdatePricing(
    $isGlobalOfferEnabled: Boolean
    $globalChatPrice: Int
    $globalCallPrice: Int
    $globalTime: Int

    $isFirstOfferEnabled: Boolean
    $firstChatPrice: Int
    $firstCallPrice: Int
    $firstTime: Int

    $isSecondOfferEnabled: Boolean
    $secondChatPrice: Int
    $secondCallPrice: Int
    $secondTime: Int
  ) {
    updatePricingConfig(
      isGlobalOfferEnabled: $isGlobalOfferEnabled
      globalChatPrice: $globalChatPrice
      globalCallPrice: $globalCallPrice
      globalTime: $globalTime

      isFirstOfferEnabled: $isFirstOfferEnabled
      firstChatPrice: $firstChatPrice
      firstCallPrice: $firstCallPrice
      firstTime: $firstTime

      isSecondOfferEnabled: $isSecondOfferEnabled
      secondChatPrice: $secondChatPrice
      secondCallPrice: $secondCallPrice
      secondTime: $secondTime
    ) {
      id
    }
  }
`;

const initialForm = {
  isGlobalOfferEnabled: false,
  globalChatPrice: 0,
  globalCallPrice: 0,
  globalTime: 0,

  isFirstOfferEnabled: false,
  firstChatPrice: 0,
  firstCallPrice: 0,
  firstTime: 0,

  isSecondOfferEnabled: false,
  secondChatPrice: 0,
  secondCallPrice: 0,
  secondTime: 0,
};

export default function PricingPanel() {
  const {
    data: priceData,
    loading,
    refetch,
  } = useQuery(GET_PRICE);

  const {
    data: configData,
    loading: configLoading,
  } = useQuery(GET_CONFIG);

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (configData?.getPricingConfig) {
      setForm((prev) => ({
        ...prev,
        ...configData.getPricingConfig,
      }));
    }
  }, [configData]);

  const [updateConfig, { loading: saving }] = useMutation(
    UPDATE_CONFIG,
    {
      onCompleted: async () => {
        toast.success("Updated Successfully");
        await refetch();
      },
      onError: (error) => {
        toast.error(error.message || "Failed to update pricing");
      },
    }
  );

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    try {
      await updateConfig({
        variables: {
          ...form,

          globalChatPrice: Number(form.globalChatPrice),
          globalCallPrice: Number(form.globalCallPrice),
          globalTime: Number(form.globalTime),

          firstChatPrice: Number(form.firstChatPrice),
          firstCallPrice: Number(form.firstCallPrice),
          firstTime: Number(form.firstTime),

          secondChatPrice: Number(form.secondChatPrice),
          secondCallPrice: Number(form.secondCallPrice),
          secondTime: Number(form.secondTime),
        },
      });
    } catch (error) {
      console.error("Pricing update error:", error);
    }
  };

  if (loading || configLoading) {
    return <p className="p-6">Loading...</p>;
  }

  const price = priceData?.getAdminPreviewPrice;

  return (
    <div className="grid grid-cols-6 items-start w-full gap-6 p-6">

      {/* PRICING CONFIG */}
      <div className="p-5 overflow-hidden border border-gray-300 shadow-xl col-span-5 rounded-xl flex flex-col items-center space-y-6">

        <h2 className="font-semibold text-lg">
          Pricing Config
        </h2>

        <div className="grid grid-cols-3 gap-5 w-full">

          {/* FIRST TIME OFFER */}
          <div className="border border-gray-200 bg-purple-200 rounded-xl shadow-xl p-4">

            <h3 className="font-semibold font-serif text-center text-sm mb-2">
              First Time Offer
            </h3>

            <Toggle
              value={form.isFirstOfferEnabled}
              onChange={() =>
                handleChange(
                  "isFirstOfferEnabled",
                  !form.isFirstOfferEnabled
                )
              }
            />

            <div className="flex flex-col gap-2">

              <Input
                label="Chat Price (₹)"
                value={form.firstChatPrice}
                onChange={(v) => handleChange("firstChatPrice", v)}
              />

              <Input
                label="Call Price (₹)"
                value={form.firstCallPrice}
                onChange={(v) => handleChange("firstCallPrice", v)}
              />

              <Input
                label="Time (Minutes)"
                value={form.firstTime}
                onChange={(v) => handleChange("firstTime", v)}
              />

            </div>
          </div>

          {/* SECOND TIME OFFER */}
          <div className="border border-gray-200 bg-violet-200 rounded-xl shadow-xl p-4">

            <h3 className="font-semibold font-serif text-center text-sm mb-2">
              Second Time Offer
            </h3>

            <Toggle
              value={form.isSecondOfferEnabled}
              onChange={() =>
                handleChange(
                  "isSecondOfferEnabled",
                  !form.isSecondOfferEnabled
                )
              }
            />

            <div className="flex flex-col gap-2">

              <Input
                label="Chat Price (₹)"
                value={form.secondChatPrice}
                onChange={(v) => handleChange("secondChatPrice", v)}
              />

              <Input
                label="Call Price (₹)"
                value={form.secondCallPrice}
                onChange={(v) => handleChange("secondCallPrice", v)}
              />

              <Input
                label="Time (Minutes)"
                value={form.secondTime}
                onChange={(v) => handleChange("secondTime", v)}
              />

            </div>
          </div>

          {/* GLOBAL OFFER */}
          <div className="border border-gray-200 bg-indigo-200 rounded-xl shadow-xl p-4">

            <h3 className="font-semibold font-serif text-center text-sm mb-2">
              Global Offer
            </h3>

            <Toggle
              value={form.isGlobalOfferEnabled}
              onChange={() =>
                handleChange(
                  "isGlobalOfferEnabled",
                  !form.isGlobalOfferEnabled
                )
              }
            />

            <div className="flex flex-col gap-2">

              <Input
                label="Chat Price (₹)"
                value={form.globalChatPrice}
                onChange={(v) => handleChange("globalChatPrice", v)}
              />

              <Input
                label="Call Price (₹)"
                value={form.globalCallPrice}
                onChange={(v) => handleChange("globalCallPrice", v)}
              />

              <Input
                label="Time (Minutes)"
                value={form.globalTime}
                onChange={(v) => handleChange("globalTime", v)}
              />

            </div>
          </div>

        </div>

        {/* UPDATE BUTTON */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-[40%] rounded-full bg-black text-white py-2 hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Update"}
        </button>

      </div>

      {/* PREVIEW PRICING */}
      <div className="overflow-hidden border border-purple-300 shadow-xl col-span-1 flex flex-col rounded-xl">

        <h2 className="font-semibold p-3 text-center bg-purple-300 mb-3">
          Preview Pricing
        </h2>

        <div className="px-4 py-2 space-y-3 text-purple-700">

          {/* FIRST OFFER PREVIEW */}
          <div className="bg-purple-50 p-2 shadow-xl rounded-xl">

            <h3 className="font-semibold text-sm mb-2">
              First Time Price
            </h3>

            <p className="font-medium">
              <span className="text-xs">Chat: ₹</span>
              {form.isFirstOfferEnabled
                ? form.firstChatPrice
                : price?.chatPrice ?? 0}
            </p>

            <p className="font-medium">
              <span className="text-xs">Call: ₹</span>
              {form.isFirstOfferEnabled
                ? form.firstCallPrice
                : price?.callPrice ?? 0}
            </p>

            <p className="font-medium">
              <span className="text-xs">Time: </span>
              {form.isFirstOfferEnabled
                ? `${form.firstTime} Min`
                : "—"}
            </p>

          </div>

          {/* SECOND OFFER PREVIEW */}
          <div className="bg-purple-50 p-2 shadow-xl rounded-xl">

            <h3 className="font-semibold text-sm mb-2">
              Second Time Price
            </h3>

            <p className="font-medium">
              <span className="text-xs">Chat: ₹</span>
              {form.isSecondOfferEnabled
                ? form.secondChatPrice
                : "—"}
            </p>

            <p className="font-medium">
              <span className="text-xs">Call: ₹</span>
              {form.isSecondOfferEnabled
                ? form.secondCallPrice
                : "—"}
            </p>

            <p className="font-medium">
              <span className="text-xs">Time: </span>
              {form.isSecondOfferEnabled
                ? `${form.secondTime} Min`
                : "—"}
            </p>

          </div>

          {/* GLOBAL OFFER PREVIEW */}
          <div className="bg-purple-50 p-2 shadow-xl rounded-xl">

            <h3 className="font-semibold text-sm mb-2">
              Global Price
            </h3>

            <p className="font-medium">
              <span className="text-xs">Chat: ₹</span>
              {form.isGlobalOfferEnabled
                ? form.globalChatPrice
                : "—"}
            </p>

            <p className="font-medium">
              <span className="text-xs">Call: ₹</span>
              {form.isGlobalOfferEnabled
                ? form.globalCallPrice
                : "—"}
            </p>

            <p className="font-medium">
              <span className="text-xs">Time: </span>
              {form.isGlobalOfferEnabled
                ? `${form.globalTime} Min`
                : "—"}
            </p>

          </div>

        </div>
      </div>

    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <div className="flex justify-between items-center mb-3">
      <span>Enable</span>

      <button
        type="button"
        onClick={onChange}
        className={`w-12 h-6 flex items-center rounded-full p-1 ${
          value ? "bg-green-500" : "bg-gray-100"
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full transform ${
            value
              ? "translate-x-6 bg-white"
              : "bg-gray-400"
          }`}
        />
      </button>
    </div>
  );
}

function Input({ label, value, onChange }) {
  return (
    <div className="mb-2 w-full">
      <p className="mb-1 text-sm font-medium">
        {label}
      </p>

      <input
        type="number"
        min="0"
        step="1"
        className="border border-gray-300 bg-white rounded-lg w-full p-2 focus:outline-none focus:ring-1 focus:ring-purple-400"
        value={value ?? 0}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
