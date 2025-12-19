"use client";

import { useState } from "react";
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";

interface FilterGroup {
    name: string;
    key: string;
    options: { label: string; value: string; count?: number }[];
}

interface ProductFiltersProps {
    filters: FilterGroup[];
    selectedFilters: Record<string, string[]>;
    priceRange: { min: number; max: number };
    onFilterChange: (key: string, values: string[]) => void;
    onPriceChange: (min: number, max: number) => void;
    onClearAll: () => void;
}

const defaultFilters: FilterGroup[] = [
    {
        name: "Category",
        key: "category",
        options: [
            { label: "Men", value: "men", count: 45 },
            { label: "Women", value: "women", count: 62 },
            { label: "Kids", value: "kids", count: 28 },
        ],
    },
    {
        name: "Size",
        key: "size",
        options: [
            { label: "XS", value: "xs" },
            { label: "S", value: "s" },
            { label: "M", value: "m" },
            { label: "L", value: "l" },
            { label: "XL", value: "xl" },
            { label: "XXL", value: "xxl" },
        ],
    },
    {
        name: "Color",
        key: "color",
        options: [
            { label: "Black", value: "black" },
            { label: "White", value: "white" },
            { label: "Blue", value: "blue" },
            { label: "Red", value: "red" },
            { label: "Green", value: "green" },
            { label: "Brown", value: "brown" },
        ],
    },
];

function FilterSection({
    filter,
    selectedValues,
    onChange,
    defaultOpen = false,
}: {
    filter: FilterGroup;
    selectedValues: string[];
    onChange: (values: string[]) => void;
    defaultOpen?: boolean;
}) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const toggleOption = (value: string) => {
        if (selectedValues.includes(value)) {
            onChange(selectedValues.filter((v) => v !== value));
        } else {
            onChange([...selectedValues, value]);
        }
    };

    return (
        <div className="border-b border-gray-200 py-4">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-full text-left font-medium text-gray-900"
            >
                {filter.name}
                {isOpen ? (
                    <ChevronUp className="w-4 h-4" />
                ) : (
                    <ChevronDown className="w-4 h-4" />
                )}
            </button>
            {isOpen && (
                <div className="mt-4 space-y-3">
                    {filter.options.map((option) => (
                        <label
                            key={option.value}
                            className="flex items-center gap-3 cursor-pointer group"
                        >
                            <input
                                type="checkbox"
                                checked={selectedValues.includes(option.value)}
                                onChange={() => toggleOption(option.value)}
                                className="w-4 h-4 rounded border-gray-300 text-black focus:ring-black"
                            />
                            <span className="text-gray-600 group-hover:text-gray-900">
                                {option.label}
                            </span>
                            {option.count !== undefined && (
                                <span className="text-gray-400 text-sm">({option.count})</span>
                            )}
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}

function PriceRangeFilter({
    min,
    max,
    onChange,
}: {
    min: number;
    max: number;
    onChange: (min: number, max: number) => void;
}) {
    const [isOpen, setIsOpen] = useState(true);
    const [localMin, setLocalMin] = useState(min.toString());
    const [localMax, setLocalMax] = useState(max.toString());

    const handleApply = () => {
        onChange(parseFloat(localMin) || 0, parseFloat(localMax) || 1000);
    };

    return (
        <div className="border-b border-gray-200 py-4">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-full text-left font-medium text-gray-900"
            >
                Price Range
                {isOpen ? (
                    <ChevronUp className="w-4 h-4" />
                ) : (
                    <ChevronDown className="w-4 h-4" />
                )}
            </button>
            {isOpen && (
                <div className="mt-4 space-y-4">
                    <div className="flex gap-4">
                        <div>
                            <Label className="text-xs text-gray-500">Min</Label>
                            <Input
                                type="number"
                                value={localMin}
                                onChange={(e) => setLocalMin(e.target.value)}
                                placeholder="0"
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label className="text-xs text-gray-500">Max</Label>
                            <Input
                                type="number"
                                value={localMax}
                                onChange={(e) => setLocalMax(e.target.value)}
                                placeholder="1000"
                                className="mt-1"
                            />
                        </div>
                    </div>
                    <Button size="sm" onClick={handleApply} className="w-full">
                        Apply
                    </Button>
                </div>
            )}
        </div>
    );
}

function FilterContent({
    filters,
    selectedFilters,
    priceRange,
    onFilterChange,
    onPriceChange,
    onClearAll,
}: ProductFiltersProps) {
    const totalActiveFilters = Object.values(selectedFilters).flat().length;

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between pb-4 border-b">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                {totalActiveFilters > 0 && (
                    <button
                        onClick={onClearAll}
                        className="text-sm text-gray-500 hover:text-gray-900"
                    >
                        Clear all ({totalActiveFilters})
                    </button>
                )}
            </div>

            <PriceRangeFilter
                min={priceRange.min}
                max={priceRange.max}
                onChange={onPriceChange}
            />

            {filters.map((filter, index) => (
                <FilterSection
                    key={filter.key}
                    filter={filter}
                    selectedValues={selectedFilters[filter.key] || []}
                    onChange={(values) => onFilterChange(filter.key, values)}
                    defaultOpen={index === 0}
                />
            ))}
        </div>
    );
}

export function ProductFilters({
    filters = defaultFilters,
    selectedFilters,
    priceRange,
    onFilterChange,
    onPriceChange,
    onClearAll,
}: ProductFiltersProps) {
    return (
        <>
            {/* Desktop Filters */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
                <FilterContent
                    filters={filters}
                    selectedFilters={selectedFilters}
                    priceRange={priceRange}
                    onFilterChange={onFilterChange}
                    onPriceChange={onPriceChange}
                    onClearAll={onClearAll}
                />
            </aside>

            {/* Mobile Filter Sheet */}
            <div className="lg:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="sm">
                            <SlidersHorizontal className="w-4 h-4 mr-2" />
                            Filters
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-full max-w-xs">
                        <SheetHeader>
                            <SheetTitle>Filters</SheetTitle>
                        </SheetHeader>
                        <div className="mt-6">
                            <FilterContent
                                filters={filters}
                                selectedFilters={selectedFilters}
                                priceRange={priceRange}
                                onFilterChange={onFilterChange}
                                onPriceChange={onPriceChange}
                                onClearAll={onClearAll}
                            />
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </>
    );
}
