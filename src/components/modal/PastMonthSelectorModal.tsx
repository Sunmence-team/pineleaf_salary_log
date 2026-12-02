import { useState } from "react";
import Modal from "./Modal";
import type { PastMonthSelectorModalProps } from "../../store/sharedinterfaces";
import {
  formatMonthYear,
  getMonthsBackward,
} from "../../utilities/FormatterUtility";
import { HiOutlineArrowRight } from "react-icons/hi2";

const PastMonthSelectorModal = ({
  isOpen,
  onCancel,
  onConfirm,
}: PastMonthSelectorModalProps) => {
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const last12Months = getMonthsBackward(12);

  if (!isOpen) return null;

  return (
    <Modal onClose={onCancel}>
      <div className="p-2 md:p-4 flex flex-col gap-6">
        <div className="flex items-start gap-3 pr-6">
          <div className="text-center md:text-left w-full">
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">
              Which month are you paying for?
            </h3>
            <p className="text-sm text-gray-500">
              Select the month you want to process salary payments for your
              employees.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="past-month-select"
            className="text-sm font-medium text-gray-700"
          >
            Select month
          </label>
          <select
            id="past-month-select"
            name="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 bg-pryClr/2 outline-none focus:border-pryClr focus:ring-2 focus:ring-pryClr/20 transition-all cursor-pointer"
          >
            <option value="" disabled>
              Select a month
            </option>
            {last12Months.map((item, idx) => (
              <option key={idx} value={`${item.year}-${item.number}`}>
                {`${item.month}, ${item.year}`}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col-reverse md:flex-row gap-3 pt-2 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="w-full md:w-auto px-6 h-11 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(formatMonthYear(selectedMonth))}
            disabled={!selectedMonth}
            className="w-full md:w-auto px-6 h-11 rounded-lg bg-pryClr text-white font-medium hover:bg-pryClr/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Next</span>
            <HiOutlineArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PastMonthSelectorModal;
