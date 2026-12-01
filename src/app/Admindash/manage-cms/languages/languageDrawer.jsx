
"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import toast from "react-hot-toast";

export default function LanguageDrawer({
  open,
  onClose,
  selected,
  refetch,
  CREATE_ITEM,
  UPDATE_ITEM,
}) {
  const [form, setForm] = useState({
    name: "",
    sortOrder: 0,
  });

  const [createLanguage, { loading: creating }] =
    useMutation(CREATE_ITEM);

  const [updateLanguage, { loading: updating }] =
    useMutation(UPDATE_ITEM);

  useEffect(() => {
    if (selected) {
      setForm({
        name: selected.name || "",
        sortOrder: selected.sortOrder ?? 0,
      });
    } else {
      setForm({
        name: "",
        sortOrder: 0,
      });
    }
  }, [selected, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Language name is required");
      return;
    }

    try {
      if (selected) {
        await updateLanguage({
          variables: {
            input: {
              id: selected.id,
              name: form.name.trim(),
              sortOrder: Number(form.sortOrder) || 0,
            },
          },
        });

        toast.success("Language updated successfully");
      } else {
        await createLanguage({
          variables: {
            input: {
              name: form.name.trim(),
              sortOrder: Number(form.sortOrder) || 0,
            },
          },
        });

        toast.success("Language created successfully");
      }

      await refetch();
      onClose();
    } catch (error) {
      console.error("Language save error:", error);
      toast.error(
        error?.message || "Something went wrong"
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl">
        <div className="mb-7 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {selected ? "Edit Language" : "Create Language"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-gray-500"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Language Name
            </label>

            <input
              type="text"
              placeholder="e.g. Hindi"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Sort Order
            </label>

            <input
              type="number"
              min="0"
              value={form.sortOrder}
              onChange={(e) =>
                setForm({
                  ...form,
                  sortOrder: e.target.value,
                })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-violet-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full border border-gray-300 py-3"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={creating || updating}
              className="w-full rounded-full bg-violet-600 py-3 text-white disabled:opacity-50"
            >
              {creating || updating
                ? "Saving..."
                : selected
                  ? "Update Language"
                  : "Create Language"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
