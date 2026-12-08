"use client";

import React from "react";

export interface ProductVariantForm {
  _id?: string;
  label: string;
  sku: string;
  attributes: Array<{ name: string; value: string }>;
  price?: number;
  discountPrice?: number;
  stock: number;
  image: string;
  isActive: boolean;
}

interface ProductVariantsEditorProps {
  variants: ProductVariantForm[];
  onChange: (variants: ProductVariantForm[]) => void;
}

const fieldClass =
  "w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none focus:border-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-800 dark:text-admin-gray-100";

export default function ProductVariantsEditor({
  variants,
  onChange,
}: ProductVariantsEditorProps) {
  const updateVariant = (
    index: number,
    update: (variant: ProductVariantForm) => ProductVariantForm,
  ) => {
    onChange(variants.map((variant, currentIndex) =>
      currentIndex === index ? update(variant) : variant,
    ));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-admin-gray-900 dark:text-admin-gray-100">
            Product variants
          </h3>
          <p className="text-sm text-admin-gray-600 dark:text-admin-gray-400">
            Each option has its own SKU and stock. Price and image overrides are optional.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange([
            ...variants,
            {
              label: "",
              sku: "",
              attributes: [],
              stock: 0,
              image: "",
              isActive: true,
            },
          ])}
          disabled={variants.length >= 50}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Add variant
        </button>
      </div>

      {variants.map((variant, index) => (
        <fieldset
          key={variant._id || `new-variant-${index}`}
          className="space-y-4 rounded-lg border border-admin-gray-200 p-4 dark:border-admin-gray-700"
        >
          <div className="flex items-center justify-between gap-3">
            <legend className="px-1 font-medium text-admin-gray-900 dark:text-admin-gray-100">
              Variant {index + 1}
            </legend>
            <button
              type="button"
              onClick={() => onChange(variants.filter((_, i) => i !== index))}
              className="text-sm font-medium text-red-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-sm text-admin-gray-700 dark:text-admin-gray-300">
              Label
              <input
                className={fieldClass}
                value={variant.label}
                maxLength={100}
                onChange={(event) => updateVariant(index, (current) => ({
                  ...current,
                  label: event.target.value,
                }))}
                placeholder="e.g. Black / 1TB"
              />
            </label>
            <label className="space-y-1 text-sm text-admin-gray-700 dark:text-admin-gray-300">
              SKU
              <input
                className={fieldClass}
                value={variant.sku}
                maxLength={80}
                onChange={(event) => updateVariant(index, (current) => ({
                  ...current,
                  sku: event.target.value,
                }))}
                placeholder="Unique SKU"
              />
            </label>
            <label className="space-y-1 text-sm text-admin-gray-700 dark:text-admin-gray-300">
              Price override
              <input
                className={fieldClass}
                type="number"
                min="0"
                step="0.01"
                value={variant.price ?? ""}
                onChange={(event) => updateVariant(index, (current) => ({
                  ...current,
                  price: event.target.value === "" ? undefined : Number(event.target.value),
                }))}
              />
            </label>
            <label className="space-y-1 text-sm text-admin-gray-700 dark:text-admin-gray-300">
              Discount price override
              <input
                className={fieldClass}
                type="number"
                min="0"
                step="0.01"
                value={variant.discountPrice ?? ""}
                onChange={(event) => updateVariant(index, (current) => ({
                  ...current,
                  discountPrice: event.target.value === "" ? undefined : Number(event.target.value),
                }))}
              />
            </label>
            <label className="space-y-1 text-sm text-admin-gray-700 dark:text-admin-gray-300">
              Stock
              <input
                className={fieldClass}
                type="number"
                min="0"
                step="1"
                value={variant.stock}
                onChange={(event) => updateVariant(index, (current) => ({
                  ...current,
                  stock: Math.max(0, Math.floor(Number(event.target.value) || 0)),
                }))}
              />
            </label>
            <label className="space-y-1 text-sm text-admin-gray-700 dark:text-admin-gray-300 lg:col-span-2">
              Image URL override
              <input
                className={fieldClass}
                type="text"
                value={variant.image}
                onChange={(event) => updateVariant(index, (current) => ({
                  ...current,
                  image: event.target.value,
                }))}
                placeholder="https://..."
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-sm text-admin-gray-700 dark:text-admin-gray-300">
              <input
                type="checkbox"
                checked={variant.isActive}
                onChange={(event) => updateVariant(index, (current) => ({
                  ...current,
                  isActive: event.target.checked,
                }))}
              />
              Available to customers
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                Options (color, size, edition, etc.)
              </span>
              <button
                type="button"
                disabled={variant.attributes.length >= 10}
                onClick={() => updateVariant(index, (current) => ({
                  ...current,
                  attributes: [...current.attributes, { name: "", value: "" }],
                }))}
                className="text-sm font-medium text-blue-600 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add option
              </button>
            </div>
            {variant.attributes.map((attribute, attributeIndex) => (
              <div
                key={`${index}-${attributeIndex}`}
                className="grid grid-cols-[1fr_1fr_auto] gap-2"
              >
                <input
                  className={fieldClass}
                  aria-label={`Variant ${index + 1} option name`}
                  value={attribute.name}
                  maxLength={40}
                  placeholder="Name (e.g. Color)"
                  onChange={(event) => updateVariant(index, (current) => ({
                    ...current,
                    attributes: current.attributes.map((item, i) =>
                      i === attributeIndex ? { ...item, name: event.target.value } : item,
                    ),
                  }))}
                />
                <input
                  className={fieldClass}
                  aria-label={`Variant ${index + 1} option value`}
                  value={attribute.value}
                  maxLength={80}
                  placeholder="Value (e.g. Black)"
                  onChange={(event) => updateVariant(index, (current) => ({
                    ...current,
                    attributes: current.attributes.map((item, i) =>
                      i === attributeIndex ? { ...item, value: event.target.value } : item,
                    ),
                  }))}
                />
                <button
                  type="button"
                  aria-label="Remove option"
                  onClick={() => updateVariant(index, (current) => ({
                    ...current,
                    attributes: current.attributes.filter((_, i) => i !== attributeIndex),
                  }))}
                  className="rounded px-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
