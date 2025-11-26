"use client";

import React, { forwardRef, useImperativeHandle } from "react";
import SearchSuggestions from "@/components/search/SearchSuggestions";
import SearchInput from "@/components/search/SearchInput";
import { useSearchQuery } from "@/hooks/useSearchQuery";
import { analytics } from "@/lib/analytics";
import { usePathname } from "next/navigation";

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
  isLoading?: boolean;
}

export interface SearchBarRef {
  resetQuery: () => void;
}

const SearchBar = forwardRef<SearchBarRef, SearchBarProps>(
  (
    {
      onSearch,
      placeholder = "Search your destination...",
      className = "",
      isLoading = false,
    },
    ref
  ) => {
    const { query, setQuery, isFocused, setIsFocused, isGenerating } =
      useSearchQuery();
    const pathname = usePathname();

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (isGenerating || isLoading) return;

      if (query.trim()) {
        // Fermer les suggestions lors de la soumission
        setIsFocused(false);
        // Track search submission
        analytics.searchSubmitted({
          query: query.trim(),
          source: pathname === "/explore" ? "explore" : "homepage",
          query_length: query.trim().length,
        });

        onSearch(query);
      }
    };

    const handleSuggestionClick = (suggestion: string) => {
      if (isGenerating || isLoading) return;

      // Fermer les suggestions après sélection
      setIsFocused(false);
      setQuery(suggestion);
      onSearch(suggestion);
    };

    const resetQuery = () => {
      setQuery("");
    };

    useImperativeHandle(ref, () => ({
      resetQuery,
    }));

    return (
      <div className="relative" data-search-bar>
        <SearchInput
          query={query}
          setQuery={setQuery}
          isFocused={isFocused}
          setIsFocused={setIsFocused}
          isGenerating={isGenerating || isLoading}
          onSubmit={handleSubmit}
          placeholder={placeholder}
          className={className}
        />

        <SearchSuggestions
          isFocused={isFocused}
          onSuggestionClick={handleSuggestionClick}
        />
      </div>
    );
  }
);

SearchBar.displayName = "SearchBar";

export default SearchBar;
