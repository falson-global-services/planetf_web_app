"use client"

import React, { useState } from 'react';
import axios from 'axios'; 
import { BASE_URL } from '@/utils/baseUrl';
import { CustomTitle } from '@/components/Form/CustomTitle';
import { axiosInstance } from '@/lib/axios';

type Props = {};

const Security = (props: Props) => {
  const [userName, setUserName] = useState('');
  const [code, setCode] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axiosInstance.post(`/login-2fa`, {
        user_name: userName,
        code: code,
      });
      console.log(response.data);
      // Handle success, e.g., navigate to another page or show a success message
    } catch (error) {
      console.error(error);
      // Handle error, e.g., show an error message
    }
  };

  return (
    <div className="flex flex-col gap-16">
      <CustomTitle
        title="Enable 2FA Security"
        desc="Fill out the form below correctly to change your security outside the app. "
      />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full md:w-[40%] pb-10">
        <div className="flex flex-col">
          <label htmlFor="user_name" className="block text-sm font-medium leading-6 text-gray-900 mb-2">User Name</label>
          <input
            type="text"
            id="user_name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="code" className="block text-sm font-medium leading-6 text-gray-900 mb-2">Code</label>
          <input
            type="text"
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
          />
        </div>
        <button type="submit" className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#164e63] hover:opacity-80  text-white w-full px-4 py-3">
          Submit
        </button>
      </form>
    </div>
  );
};

export default Security;
