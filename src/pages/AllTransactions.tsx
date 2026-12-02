import React, { useEffect, useState, useMemo } from "react";
import type {
  groupTransactionProps,
  transactionsProps,
} from "../store/sharedinterfaces";
import { toast } from "sonner";
import PaginationControls from "../utilities/PaginationControls";
import {
  formatISODateToCustom,
  formatMonthYear,
  formatterUtility,
  getMonthsBackward,
} from "../utilities/FormatterUtility";
import { CgSpinner } from "react-icons/cg";
import { Link } from "react-router-dom";
import { useTransactionsQuery } from "../hooks/useApiQueries";
import { getErrorMessage } from "../utilities/api";

interface AllCotransactionsProps {
  isRecent: boolean;
}

const AllTransactions: React.FC<AllCotransactionsProps> = ({ isRecent }) => {
  const [selectedMonth, setSelectedMonth] = useState("");
  const [currentPageFromApi, setCurrentPageFromApi] = useState(1);
  const [openMonth, setOpenMonth] = useState<string | null>(null);
  const [currentAvailableTransactionPage, setCurrentAvailableTransactionPage] =
    useState(1);

  const apiItemsPerPage = 10;
  const paymentsPerPage = 10;

  // React Query hook
  const { data, isLoading, isFetching, isPlaceholderData, error } =
    useTransactionsQuery({
      month: selectedMonth === "all" ? "" : selectedMonth,
      page: currentPageFromApi,
      per_page: apiItemsPerPage,
      payments_page: currentAvailableTransactionPage,
      payments_per_page: paymentsPerPage,
    });

  const transactions: groupTransactionProps[] = useMemo(
    () => data?.data ?? [],
    [data],
  );
  const totalApiPages = useMemo(
    () =>
      selectedMonth && selectedMonth !== "all"
        ? (data?.pagination?.total_groups ?? 1)
        : (data?.pagination?.last_page ?? 1),
    [data, selectedMonth],
  );

  useEffect(() => {
    if (error) {
      toast.error(getErrorMessage(error, "Failed to load transactions."));
    }
  }, [error]);

  useEffect(() => {
    setCurrentPageFromApi(1);
    setCurrentAvailableTransactionPage(1);
    setOpenMonth(null);
  }, [selectedMonth]);

  useEffect(() => {
    setCurrentAvailableTransactionPage(1);
    setOpenMonth(null);
  }, [currentPageFromApi]);

  const transactionToShow = isRecent ? transactions.slice(0, 5) : transactions;

  const convertToCSV = (data: Record<string, unknown>[]) => {
    if (!data.length) return "";

    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((obj) =>
      Object.values(obj)
        .map((value) => `"${value}"`)
        .join(","),
    );
    return [headers, ...rows].join("\n");
  };

  const downloadCSV = (
    data: Record<string, unknown>[],
    fileName = "transactions.csv",
  ) => {
    const csv = convertToCSV(data);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`flex flex-col gap-8 ${isRecent ? "p-0" : "px-4 lg:px-6"}`}>
      <div className="overflow-x-auto rounded-lg no-scrollbar w-full lg:p-0 pe-4">
        {!isRecent ? (
          <div className="flex items-center justify-end mb-6">
            <div className="">
              <select
                name="yearBack"
                onChange={(e) => setSelectedMonth(e.target.value)}
                id="yearBack"
                className="py-2 border border-gray-300 rounded-md focus:outline-none focus:border-pryClr pl-2 pr-5 cursor-pointer"
              >
                <option selected disabled>
                  Filter by month
                </option>
                <option value={"all"}>All</option>
                {getMonthsBackward().map((month, idx) => (
                  <option
                    key={idx}
                    value={`${month.year}-${month.number}`}
                  >{`${month.month}, ${month.year}`}</option>
                ))}
              </select>
            </div>
          </div>
        ) : null}
        <div className="flex flex-col gap-3">
          {isLoading ? (
            <div className="flex items-center flex-col justify-center h-[40vh]">
              <CgSpinner className="text-4xl sm:text-5xl lg:text-6xl animate-spin" />
              <h2 className="text-base sm:text-xl lg:text-2xl font-medium">
                Loading transactions...
              </h2>
            </div>
          ) : transactionToShow.length === 0 ? (
            <div className="flex items-center flex-col justify-center h-[40vh]">
              <h2 className="text-base sm:text-xl lg:text-2xl font-medium">
                No recent transactions
              </h2>
            </div>
          ) : (
            transactionToShow.map((t) => (
              <div
                className="flex flex-col gap-3 bg-white border border-black/10 rounded-lg p-4"
                key={t.month}
              >
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <h2 className="text-xl font-semibold">{t.month}</h2>
                    <h4 className="font-medium text-sm text-gray-600">
                      Total amount paid: N{t.total_amount.toLocaleString()}
                    </h4>
                  </div>
                  <div className="flex items-stretch flex-col lg:flex-row gap-4">
                    <Link
                      className="bg-pryClr text-white rounded-lg h-[45px] px-4 text-sm cursor-pointer font-semibold flex items-center justify-center"
                      to={`/managepayments/failed?month${formatMonthYear(t.month)}`}
                    >
                      View Failed transactions
                    </Link>
                    <button
                      className="bg-pryClr text-white rounded-lg h-[45px] px-4 text-sm cursor-pointer font-semibold"
                      onClick={() => {
                        if (openMonth === t.month) {
                          setOpenMonth(null);
                        } else {
                          setOpenMonth(t.month);
                          setCurrentAvailableTransactionPage(1);
                        }
                      }}
                    >
                      View transaction
                    </button>
                    <button
                      className="bg-tetClr text-white rounded-lg h-[45px] px-4 text-sm cursor-pointer font-semibold"
                      onClick={() => {
                        if (!t.payments?.length) {
                          toast.error(
                            "No transactions available for this month",
                          );
                          return;
                        }
                        const loading = toast.loading("Exporting as CSV");

                        const formatted = t.payments.map(
                          (item: transactionsProps) => ({
                            EmployeeName:
                              item.employer_details?.full_name || "-",
                            Amount: item.amount,
                            Reference:
                              item.employer_details?.recipient_code || "-",
                            Status: item.status,
                            PaymentDate:
                              formatISODateToCustom(item.created_at) || "-",
                          }),
                        );

                        downloadCSV(formatted, `${t.month}-transactions.csv`);
                        toast.dismiss(loading);
                      }}
                    >
                      Export as CSV
                    </button>
                  </div>
                </div>
                {openMonth === t.month ? (
                  <>
                    <table className="w-full text-center">
                      <thead>
                        <tr className="bg-white/61 h-[77px]">
                          <th className="text-xs whitespace-nowrap">S/N</th>
                          <th className="text-xs whitespace-nowrap">
                            Employee Name
                          </th>

                          <th className="text-xs whitespace-nowrap">
                            Amount
                          </th>
                          <th className="text-xs whitespace-nowrap">REF</th>
                          <th className="text-xs whitespace-nowrap">
                            Status
                          </th>
                          <th className="text-xs whitespace-nowrap">
                            Payment Date
                          </th>
                        </tr>
                      </thead>
                      <tbody
                        className={
                          isFetching && isPlaceholderData
                            ? "opacity-60 transition-opacity"
                            : ""
                        }
                      >
                        {t.payments.map((payment, idx) => (
                          <tr
                            key={payment.id ?? idx}
                            className={`${idx % 2 === 0 ? "bg-secClr/90" : "bg-[#FFF]"} h-[50px] border-y border-black/10`}
                          >
                            <td>
                              {(t.payments_pagination?.from ??
                                (currentAvailableTransactionPage - 1) *
                                  (t.payments_pagination?.per_page ??
                                    paymentsPerPage) +
                                  1) + idx}
                            </td>
                            <td className="p-4 text-xs whitespace-nowrap font-medium">
                              {payment?.employer_details?.full_name || "-"}
                            </td>
                            <td className="p-4 text-xs whitespace-nowrap font-medium">
                              N
                              {formatterUtility(
                                Number(payment.amount.toLocaleString()),
                              ) || "-"}
                            </td>
                            <td className="p-4 text-xs whitespace-nowrap font-medium">
                              {payment?.employer_details?.recipient_code || "-"}
                            </td>

                            <td className="p-4 text-xs whitespace-nowrap capitalize">
                              {payment.status || "-"}
                            </td>

                            <td className="p-4 text-xs whitespace-nowrap text-pryClr font-bold">
                              {formatISODateToCustom(payment.created_at) || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr
                          className={
                            "bg-white/61 h-[65px] border-t border-black/10"
                          }
                        >
                          <td className="text-center p-4" colSpan={6}>
                            <div className="flex flex-col items-center gap-2">
                              {isFetching && isPlaceholderData ? (
                                <span className="text-xs text-gray-500">
                                  Loading page...
                                </span>
                              ) : null}
                              <PaginationControls
                                currentPage={
                                  t.payments_pagination?.current_page ??
                                  currentAvailableTransactionPage
                                }
                                totalPages={
                                  t.payments_pagination?.last_page ?? 1
                                }
                                setCurrentPage={
                                  setCurrentAvailableTransactionPage
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </>
                ) : null}
              </div>
            ))
          )}
          <div className={"mt-2 flex items-center justify-center"}>
            <PaginationControls
              currentPage={currentPageFromApi}
              totalPages={totalApiPages}
              setCurrentPage={setCurrentPageFromApi}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllTransactions;
