import React from "react";

interface PaginationProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  totalPages,
  currentPage,
  onPageChange,
}) => {
  // Calculate the range of pages being displayed
  const startEntry = (currentPage - 1) * 5 + 1;
  const endEntry = Math.min(currentPage * 5, totalPages * 5);

  // Determine if there are pages before and after the current page
  const hasPrevPages = currentPage > 1;
  const hasNextPages = currentPage < totalPages;

  return (
    <div className="w-full flex flex-col gap-5 md:flex-row  md:justify-between items-center my-6">
      <div>
        Showing {startEntry} to {endEntry} of {totalPages * 5} entries
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={() =>
            onPageChange(hasPrevPages ? Math.max(currentPage - 1, 1) : 1)
          }
          disabled={!hasPrevPages}
          className={`px-4 py-2 mx-2 rounded-md ${
            !hasPrevPages
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-500 text-white"
          }`}
        >
          Previous
        </button>

        <span>{currentPage}</span>

        <button
          onClick={() =>
            onPageChange(
              hasNextPages ? Math.min(currentPage + 1, totalPages) : totalPages
            )
          }
          disabled={!hasNextPages}
          className={`px-4 py-2 mx-2 rounded-md ${
            !hasNextPages
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-500 text-white"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
};
