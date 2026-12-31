
"use client";

import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";

const GET_KUNDALI_PRODUCTS = gql`
  query GetKundaliProducts {
    getKundaliProducts {
      data {
  id
  name
  code
  category
  description
  image
  price
  isActive
}
      totalCount
    }
  }
`;

const CREATE_KUNDALI_PRODUCT = gql`
  mutation CreateKundaliProduct(
    $name: String!
    $code: String!
    $category: String!
    $description: String
    $image: String
    $price: Float!
    $isActive: Boolean
  ) {
    createKundaliProduct(
      name: $name
      code: $code
      category: $category
      description: $description
      image: $image
      price: $price
      isActive: $isActive
    ) {
      id
      name
      category
    }
  }
`;

const UPDATE_KUNDALI_PRODUCT = gql`
  mutation UpdateKundaliProduct(
    $id: ID!
    $name: String
    $code: String
    $category: String
    $description: String
    $image: String
    $price: Float
    $isActive: Boolean
  ) {
    updateKundaliProduct(
      id: $id
      name: $name
      code: $code
      category: $category
      description: $description
      image: $image
      price: $price
      isActive: $isActive
    ) {
      id
      name
      category
    }
  }
`;

const DELETE_KUNDALI_PRODUCT = gql`
  mutation DeleteKundaliProduct($id: ID!) {
    deleteKundaliProduct(id: $id)
  }
`;

const initialForm = {
  name: "",
  code: "",
   category: "",
  description: "",
  image: "",
  price: "",
  isActive: true,
};
export const PDF_REPORT_CATEGORIES = [
  {
    label: "Kundli & Life",
    value: "KUNDLI_LIFE",
  },
  {
    label: "Love, Career & Family",
    value: "LOVE_CAREER_FAMILY",
  },
  {
    label: "Numerology & Others",
    value: "NUMEROLOGY_OTHERS",
  },
];
export default function KundaliProductsAdmin() {
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);

  const {
    data,
    loading: queryLoading,
    error: queryError,
  } = useQuery(GET_KUNDALI_PRODUCTS, {
    fetchPolicy: "network-only",
  });

  const [createProduct, { loading: createLoading }] =
    useMutation(CREATE_KUNDALI_PRODUCT, {
      refetchQueries: [{ query: GET_KUNDALI_PRODUCTS }],
      awaitRefetchQueries: true,
    });

  const [updateProduct, { loading: updateLoading }] =
    useMutation(UPDATE_KUNDALI_PRODUCT, {
      refetchQueries: [{ query: GET_KUNDALI_PRODUCTS }],
      awaitRefetchQueries: true,
    });

  const [deleteProduct, { loading: deleteLoading }] =
    useMutation(DELETE_KUNDALI_PRODUCT, {
      refetchQueries: [{ query: GET_KUNDALI_PRODUCTS }],
      awaitRefetchQueries: true,
    });

  const products = data?.getKundaliProducts?.data || [];
  const totalCount = data?.getKundaliProducts?.totalCount || 0;

  const loading = createLoading || updateLoading;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.code.trim()) {
      alert("Name and Code are required");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      alert("Please enter a valid price");
      return;
    }
if (!form.category) {
  alert("Please select a PDF Report Category");
  return;
}
    const variables = {
      name: form.name.trim(),
      code: form.code.trim(),
        category: form.category,
      description: form.description.trim() || null,
      image: form.image.trim() || null,
      price: Number(form.price),
      isActive: form.isActive,
    };

    try {
      if (editId) {
        await updateProduct({
          variables: {
            id: editId,
            ...variables,
          },
        });

        alert("Kundali Product Updated Successfully");
      } else {
        await createProduct({
          variables,
        });

        alert("Kundali Product Created Successfully");
      }

      resetForm();
    } catch (error) {
      console.error(error);
      alert(
        error.message || "Something went wrong"
      );
    }
  };

  const handleEdit = (product) => {
    setEditId(product.id);

    setForm({
      name: product.name || "",
      code: product.code || "",
       category: product.category || "",
      description: product.description || "",
      image: product.image || "",
      price: product.price ?? "",
      isActive: product.isActive,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await deleteProduct({
        variables: { id },
      });

      if (editId === id) {
        resetForm();
      }

      alert("Product Deleted Successfully");
    } catch (error) {
      console.error(error);
      alert(
        error.message || "Unable to delete product"
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">

      {/* CREATE / UPDATE FORM */}

      <div className="border border-gray-300 shadow-xl rounded-xl p-6 mb-10">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {editId
              ? "Update Kundali Product"
              : "Create Kundali Product"}
          </h2>

          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 text-white px-4 py-2 rounded-full"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >

          <input
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
            required
            className="border border-gray-300 rounded-full p-3"
          />

          <input
            name="code"
            placeholder="Product Code"
            value={form.code}
            onChange={handleChange}
            required
            className="border border-gray-300 rounded-full p-3"
          />
          <select
  name="category"
  value={form.category}
  onChange={handleChange}
  required
  className="border border-gray-300 rounded-full p-3 bg-white w-full"
>
  <option value="">Select PDF Report Category</option>

  {PDF_REPORT_CATEGORIES.map((category) => (
    <option key={category.value} value={category.value}>
      {category.label}
    </option>
  ))}
</select>

          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            required
            className="border border-gray-300 rounded-full p-3"
          />

          <input
            name="image"
            placeholder="Image URL"
            value={form.image}
            onChange={handleChange}
            className="border border-gray-300 rounded-full p-3"
          />

          <textarea
            name="description"
            placeholder="Product Description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="border border-gray-300 rounded-xl p-3 md:col-span-2"
          />

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="w-5 h-5 accent-purple-600"
            />
            <span className="font-medium">
              Active Product
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white p-3 rounded-full font-semibold"
          >
            {loading
              ? "Please Wait..."
              : editId
                ? "Update Product"
                : "Create Product"}
          </button>

        </form>
      </div>

      {/* PRODUCT LIST */}

      <div className="border border-gray-300 shadow-xl rounded-xl p-6">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            Kundali Products
          </h2>

          <span className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full font-semibold">
            Total: {totalCount}
          </span>
        </div>

        {queryLoading ? (
          <p className="text-center py-10">
            Loading Products...
          </p>
        ) : queryError ? (
          <p className="text-red-500">
            {queryError.message}
          </p>
        ) : products.length === 0 ? (
          <p className="text-center py-10 text-gray-500">
            No Kundali Products Found
          </p>
        ) : (

          <div className="overflow-x-auto">
            <table className="w-full text-sm">

              <thead>
                <tr className="bg-purple-100 border-b">
                  <th className="text-left p-3">Image</th>
                  <th className="text-left p-3">Name</th>
                  <th className="text-left p-3">Code</th>
                  <th className="text-left p-3">Category</th>
                  <th className="text-left p-3">Description</th>
                  <th className="text-left p-3">Price</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (

                  <tr
                    key={product.id}
                    className="border-b hover:bg-purple-50"
                  >

                    <td className="p-3">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          N/A
                        </div>
                      )}
                    </td>

                    <td className="p-3 font-semibold">
                      {product.name}
                    </td>

                    <td className="p-3">
                      {product.code}
                    </td>
                    <td className="p-3">
  {PDF_REPORT_CATEGORIES.find(
    (item) => item.value === product.category
  )?.label || "-"}
</td>

                    <td className="p-3 max-w-[200px]">
                      {product.description || "-"}
                    </td>

                    <td className="p-3 font-semibold">
                      ₹{Number(product.price).toFixed(2)}
                    </td>

                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          product.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {product.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">

                        <button
                          onClick={() => handleEdit(product)}
                          className="bg-blue-500 hover:bg-blue-600 text-xs text-white px-3 py-1 rounded-full"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(product.id)
                          }
                          disabled={deleteLoading}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 text-xs rounded-full disabled:opacity-50"
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

    </div>
  );
}
