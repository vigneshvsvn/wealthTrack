import { useEffect, useState } from "react";
import { getCategories } from "../../features/transactions/categoryService";

function FilterBar({ filters, onFilterChange, onClear }) {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const data = await getCategories();
                setCategories(data);
            } catch (error) {
                console.error("Unable to load categories:", error);
            }
        };

        loadCategories();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        onFilterChange(name, value);
    };

    return (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">

                {/* Search */}
                <div className="xl:col-span-2">
                    <label className="mb-2 block text-xs font-medium text-slate-400">
                        Search
                    </label>

                    <input
                        type="text"
                        name="search"
                        value={filters.search}
                        onChange={handleChange}
                        placeholder="Search transactions..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    />
                </div>

                {/* Type */}
                <div>
                    <label className="mb-2 block text-xs font-medium text-slate-400">
                        Type
                    </label>

                    <select
                        name="type"
                        value={filters.type}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    >
                        <option value="ALL">All</option>
                        <option value="INCOME">Income</option>
                        <option value="EXPENSE">Expense</option>
                    </select>
                </div>

                {/* Category */}
                <div>
                    <label className="mb-2 block text-xs font-medium text-slate-400">
                        Category
                    </label>

                    <select
                        name="categoryId"
                        value={filters.categoryId}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    >
                        <option value="ALL">All</option>

                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Sort */}
                <div>
                    <label className="mb-2 block text-xs font-medium text-slate-400">
                        Sort
                    </label>

                    <select
                        name="sort"
                        value={filters.sort}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    >
                        <option value="DATE_DESC">Newest</option>
                        <option value="DATE_ASC">Oldest</option>
                        <option value="AMOUNT_DESC">Highest Amount</option>
                        <option value="AMOUNT_ASC">Lowest Amount</option>
                    </select>
                </div>

            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">

                {/* From Date */}
                <div>
                    <label className="mb-2 block text-xs font-medium text-slate-400">
                        From Date
                    </label>

                    <input
                        type="date"
                        name="fromDate"
                        value={filters.fromDate}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    />
                </div>

                {/* To Date */}
                <div>
                    <label className="mb-2 block text-xs font-medium text-slate-400">
                        To Date
                    </label>

                    <input
                        type="date"
                        name="toDate"
                        value={filters.toDate}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    />
                </div>

                {/* Clear */}
                <div className="flex items-end">
                    <button
                        type="button"
                        onClick={onClear}
                        className="w-full rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                        Clear Filters
                    </button>
                </div>

            </div>
        </div>
    );
}

export default FilterBar;