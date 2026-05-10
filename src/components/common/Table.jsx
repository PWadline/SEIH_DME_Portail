import { useState } from "react";
import { Eye } from "lucide-react";

const Table = ({
  data,
  columns,
  onView,
  onSelect,
  selected = [],
  selectionMode = false,
  setSelectionMode,
}) => {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filteredData = data.filter((row) =>
    columns.some((col) =>
      row[col.accessor]
        ?.toString()
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleSelectRow = (row) => {
    if (!onSelect) return;

    const alreadySelected = selected.some((r) => r.id === row.id);
    if (alreadySelected) {
      onSelect(selected.filter((r) => r.id !== row.id));
    } else {
      onSelect([...selected, row]);
    }
  };

  const [selectAll, setSelectAll] = useState(false);

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-screen-xl overflow-x-auto">
        <div className="min-w-fit mx-auto">
          <div className="bg-transparent border border-gray-300 text-white p-2 flex justify-between items-center rounded-t-xl">
            <div className="flex items-center gap-2">
              <span className="text white dark:text-black text-sm">
                Afficher par page
              </span>
              <div className="relative group">
                <button className="px-2 py-0.5 bg-[#425CA3]/50 text-sm text-black border border-gray-600 rounded-md shadow-[inset_0_1px_2px_rgba(255,255,255,0.3)] cursor-pointer">
                  {rowsPerPage}
                </button>
                <div className="absolute right-0 top-full w-10 bg-[#425CA3] border border-gray-600 rounded-md shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hidden group-hover:block">
                  {[10, 20, 30].map((value) => (
                    <div
                      key={value}
                      onClick={() => setRowsPerPage(value)}
                      className={`px-2 py-1 text-xs cursor-pointer hover:bg-black/20 hover:text-white ${rowsPerPage === value ? "bg-[#425CA3] text-white" : "text-black"}`}
                    >
                      {value}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <input
              type="text"
              placeholder="🔍 Recherche"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-600 dark:border-gray-300 rounded-full px-2 py-1 bg-[#1D2635] dark:bg-[#425CA3]/5 text-sm shadow focus:outline-none focus:ring-2 focus:ring-blue-400 text-white dark:text-black placeholder:text-gray-400 dark:placeholder:text-gray-700 w-full md:w-1/3"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                className={`px-2 py-0.5 text-sm rounded-md border border-gray-600 bg-[#425CA3]/50 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:-translate-y-[2px] transition-transform ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={currentPage === 1}
              >
                {"<"}
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-2 py-0.5 text-sm rounded-md border border-gray-600 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:-translate-y-[2px] transition-transform ${currentPage === i + 1 ? "bg-[#425CA3] text-white" : "bg-[#425CA3]/50 text-black"}`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() =>
                  setCurrentPage(Math.min(currentPage + 1, totalPages))
                }
                className={`px-2 py-0.5 text-sm rounded-md border border-gray-600 bg-[#425CA3]/50 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:-translate-y-[2px] transition-transform ${currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={currentPage === totalPages}
              >
                {">"}
              </button>
            </div>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="min-w-max w-full table-auto border-collapse">
              <thead className="bg-[#425CA3] text-white">
                <tr>
                  {selectionMode && (
                    <th className="border border-gray-300 text-center w-[70px] px-2">
                      {" "}
                      {/* ... */}{" "}
                    </th>
                  )}
                  {columns.map((col, index) => (
                    <th
                      key={col.accessor}
                      className={`border border-gray-300 px-4 py-2 text-left whitespace-nowrap ${
                        index > 2 ? "hidden md:table-cell" : ""
                      }`}
                    >
                      {col.label}
                    </th>
                  ))}
                  {/* <th className="border border-gray-300 text-center w-[60px]">Action</th> */}

                  {onView && (
                    <th className="border border-gray-300 text-center w-[60px]">
                      Action
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>
                {paginatedData.map((row, index) => (
                  <tr
                    key={index}
                    className="hover:bg-[#425CA3]/30 dark:hover:bg-[#425CA3]/50/30"
                  >
                    {selectionMode && (
                      <td className="border border-gray-300 text-center w-[70px] px-2">
                        <input
                          type="checkbox"
                          checked={selected.some((r) => r.id === row.id)}
                          onChange={() => handleSelectRow(row)}
                        />
                      </td>
                    )}
                    {columns.map((col, colIndex) => (
                      <td
                        key={col.accessor}
                        className={`border border-gray-300 px-4 py-2 text-left whitespace-nowrap ${
                          colIndex > 2 ? "hidden md:table-cell" : ""
                        }`}
                      >
                        {row[col.accessor]}
                      </td>
                    ))}
                    {/* <td className="border border-gray-300 text-center w-[60px]">
                                            <div className="flex items-center justify-center gap-2">
                                                <Eye size={18} className="text-gray-500 cursor-pointer" onClick={() => onView && onView(row)} />
                                            </div>
                                        </td> */}

                    {onView && (
                      <td className="border border-gray-300 text-center w-[60px]">
                        <div className="flex items-center justify-center">
                          <Eye
                            size={18}
                            className="text-gray-500 cursor-pointer hover:text-blue-500"
                            onClick={() => onView(row)}
                          />
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-transparent border border-gray-300 text-white p-2 flex justify-between items-center rounded-b-xl">
            <div className="flex items-center gap-2">
              <span className="text white dark:text-black text-sm">
                Afficher par page
              </span>
              <div className="relative group">
                <button className="px-2 py-0.5 bg-[#425CA3]/50 text-sm text-black border border-gray-600 rounded-md shadow-[inset_0_1px_2px_rgba(255,255,255,0.3)] cursor-pointer">
                  {rowsPerPage}
                </button>
                <div className="absolute right-0 bottom-full w-10 bg-[#425CA3] border border-gray-600 rounded-md shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hidden group-hover:block">
                  {[10, 20, 30].map((value) => (
                    <div
                      key={value}
                      onClick={() => setRowsPerPage(value)}
                      className={`px-2 py-1 text-xs cursor-pointer hover:bg-black/20 hover:text-white ${rowsPerPage === value ? "bg-[#425CA3] text-white" : "text-black"}`}
                    >
                      {value}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                className={`px-2 py-0.5 text-sm rounded-md border border-gray-600 bg-[#425CA3]/50 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:-translate-y-[2px] transition-transform ${currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={currentPage === 1}
              >
                {"<"}
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-2 py-0.5 text-sm rounded-md border border-gray-600 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:-translate-y-[2px] transition-transform ${currentPage === i + 1 ? "bg-[#425CA3] text-white" : "bg-[#425CA3]/50 text-black"}`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() =>
                  setCurrentPage(Math.min(currentPage + 1, totalPages))
                }
                className={`px-2 py-0.5 text-sm rounded-md border border-gray-600 bg-[#425CA3]/50 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:-translate-y-[2px] transition-transform ${currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""}`}
                disabled={currentPage === totalPages}
              >
                {">"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Table;
