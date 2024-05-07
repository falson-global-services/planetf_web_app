"use client"

import React, { useState } from 'react';
import { Label } from './label';
import { Input } from './input';

interface SearchInputProps {
  onSearch: (searchTerm: string) => void;
}

const SearchInput: React.FC<SearchInputProps> = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    onSearch(event.target.value.toLowerCase()); // Search in lowercase
  };

  return (
    <div className="flex items-center gap-3 w-full">
      <Label>Search:</Label>
      <Input
        placeholder=""
        value={searchTerm}
        onChange={handleSearchChange}
        className="max-w-sm"
      />
    </div>
  );
};

export default SearchInput;
