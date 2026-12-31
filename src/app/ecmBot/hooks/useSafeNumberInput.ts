"use client";

import { useState } from "react";

export function useSafeNumberInput(initial = "") {
  const [value, setValue] = useState(initial);

  const onChange = (input: string) => {
    const raw = input.replace(",", ".").replace(/[^\d.]/g, "");
    if (/^\d*\.?\d*$/.test(raw)) {
      setValue(raw);
    }
  };

  const normalizedValue = value.replace(",", ".").trim() || "0";
  const numericValue = Number(normalizedValue);
  const isValid = value !== "" && !Number.isNaN(numericValue) && numericValue > 0;

  return {
    value,
    normalizedValue,
    numericValue,
    setValue,
    onChange,
    isValid,
  };
}