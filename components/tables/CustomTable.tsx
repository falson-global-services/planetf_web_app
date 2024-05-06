"use client";

import {
  ColumnDef,
  flexRender,
  ColumnFiltersState,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Label } from "../ui/label";
import { DateRange } from "react-day-picker";
import { DatePickerWithRange } from "../DatePickerWithRange";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { DebouncedInput } from "../ui/DebouncedInput";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  setDateRange: (dateRange: [string, string]) => void;
  startDate: any;
  endDate: any;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  setDateRange,
  startDate,
  endDate,
}: DataTableProps<TData, TValue>) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      columnFilters,
    },
  });

  return (
    <div className="my-16">
      <div className="flex flex-col gap-4 lg:flex-row items-center py-4 lg:justify-between w-full">
        <div className="flex items-center gap-3 w-full">
          <Label>Search:</Label>
          <Input
            placeholder=""
            value={(table.getColumn("description")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("description")?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
        </div>
        <div className="flex items-center gap-3 w-full">
          <Label className=" whitespace-nowrap">Filter by:</Label>
          {/* <div className="w-full">
            <DatePicker
              selectsRange={true}
              startDate={startDate}
              endDate={endDate}
              onChange={(update: any) => {
                setDateRange(update);
              }}
              isClearable={true}
              className="flex h-10 w-full rounded-md border px-3 py-2 text-sm"
            />
          </div> */}
          {/* <Input
            placeholder="Search..."
            type="date"
            value={
              (table.getColumn("created_at")?.getFilterValue() as string) ?? ""
            }
            onChange={(event) =>
              table.getColumn("created_at")?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          /> */}
          {/* <DatePickerWithRange
            onSelectDateRange={onSelectDateRange}
          /> */}
        </div>
      </div>

      <div className="rounded-md border ">
        <Table>
          <TableHeader className="bg-[#164e63] ">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className="text-white font-bold text-lg capitalize "
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="text-[#163e63]">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-[#163e63] text-xl font-semibold text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="bg-[#164e63] text-white"
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="bg-[#164e63] text-white"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
