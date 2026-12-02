export const formatterUtility = (amount: number) => {
  if (amount === null || amount === undefined) {
    return "";
  }
  return amount.toLocaleString("en-NG");
};

export const formatCompactAmount = (amount: number) => {
  if (amount === null || amount === undefined) {
    return "";
  }

  const absAmount = Math.abs(amount);

  if (absAmount < 1_000_000) {
    return formatterUtility(amount);
  }

  const SI_SUFFIXES = [
    { value: 1e6, symbol: "M" }, // 1,000,000
    { value: 1e9, symbol: "B" }, // 1,000,000,000
    { value: 1e12, symbol: "T" }, // 1,000,000,000,000
  ];

  const tier = SI_SUFFIXES.filter((t) => absAmount >= t.value).pop();

  if (!tier) {
    return formatterUtility(amount);
  }

  const scaledValue = absAmount / tier.value;

  const formatted = parseFloat(scaledValue.toFixed(2)).toString();

  const sign = amount < 0 ? "-" : "";

  return `${sign}${formatted}${tier.symbol}`;
};

export const formatISODateToCustom = (isoString: string) => {
  if (!isoString) {
    return "";
  }

  const date = new Date(isoString);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);

  let hours: string | number = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12;
  hours = hours ? String(hours).padStart(2, "0") : "12";

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}${ampm}`;
};

export function formatUnderScores(input: string, capitalize = false) {
  let formatted = input.replace(/_/g, " ");

  if (capitalize) {
    formatted = formatted
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  return formatted;
}

/**
 * Formats a number with thousands separators.
 * @param value - The number or string to format.
 * @returns A formatted string (e.g., "1,000,000").
 */
export const formatNumberWithCommas = (value: number | string): string => {
  const num = Number(value);
  if (isNaN(num)) {
    return "";
  }
  return new Intl.NumberFormat("en-US").format(num);
};

/**
 * Removes all non-digit characters from a string.
 * @param value - The string to unformat.
 * @returns A string containing only digits.
 */
export const unformatNumber = (value: string): string => {
  return value.replace(/\D/g, "");
};

export function formatMonthYear(dateString: string): string {
  const date = new Date(dateString);

  // getMonth() is zero-indexed (0-11), so we add 1
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

export const formatDateToYYYYMMDD = (date: Date) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-indexed
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export function getMonthsBackward(count = 24) {
  const result = [];
  const date = new Date();

  for (let i = 0; i < count; i++) {
    const year = date.getFullYear();
    const monthNumber = date.getMonth() + 1;
    const monthName = date.toLocaleString("default", { month: "long" });

    result.push({
      month: monthName,
      number: monthNumber,
      year,
    });

    date.setMonth(date.getMonth() - 1);
  }

  return result;
}
